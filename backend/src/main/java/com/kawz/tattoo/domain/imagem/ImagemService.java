package com.kawz.tattoo.domain.imagem;

import com.kawz.tattoo.api.imagem.ImagemMapper;
import com.kawz.tattoo.api.imagem.dto.ImagemInput;
import com.kawz.tattoo.api.imagem.dto.ImagemResponse;
import com.kawz.tattoo.api.imagem.dto.UploadLoteResponse;
import com.kawz.tattoo.infrastructure.integration.ArquivoRemotoClient;
import com.kawz.tattoo.domain.exception.IntegracaoException;
import java.util.ArrayList;
import java.util.Set;
import com.kawz.tattoo.application.gateway.ArmazenamentoImagensGateway;
import com.kawz.tattoo.domain.exception.BusinessException;
import com.kawz.tattoo.domain.exception.ResourceNotFoundException;
import com.kawz.tattoo.domain.projeto.Projeto;
import com.kawz.tattoo.domain.projeto.ProjetoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * Imagens dos projetos do tatuador autenticado. O acesso ao armazenamento passa
 * por {@link ArmazenamentoImagensGateway}, não pelo cliente do fornecedor.
 */
@Service
public class ImagemService {

    private final ImagemRepository imagens;
    private final ProjetoRepository projetos;
    private final ArmazenamentoImagensGateway armazenamento;
    private final ArquivoRemotoClient arquivos;

    static final int MAX_ARQUIVOS_POR_ENVIO = 10;
    static final long MAX_BYTES_POR_ARQUIVO = 10L * 1024 * 1024;
    static final Set<String> TIPOS_PERMITIDOS = Set.of("image/jpeg", "image/png", "image/webp", "image/gif");

    public ImagemService(ImagemRepository imagens, ProjetoRepository projetos,
                         ArmazenamentoImagensGateway armazenamento, ArquivoRemotoClient arquivos) {
        this.arquivos = arquivos;
        this.imagens = imagens;
        this.projetos = projetos;
        this.armazenamento = armazenamento;
    }

    /**
     * Envia o arquivo ao armazenamento e registra a imagem no projeto. Se o banco
     * falhar depois do upload, o arquivo é removido para não ficar órfão.
     */
    @Transactional
    public ImagemResponse enviar(Integer projetoId, MultipartFile arquivo, Integer tatuadorId) {
        Projeto projeto = obterProjetoDoTatuador(projetoId, tatuadorId);
        if (arquivo == null || arquivo.isEmpty()) throw new BusinessException("Arquivo de imagem vazio");
        String tipo = arquivo.getContentType();
        if (tipo == null || !TIPOS_PERMITIDOS.contains(tipo.toLowerCase())) {
            throw new BusinessException("Formato não suportado (use JPG, PNG, WebP ou GIF)");
        }
        byte[] conteudo;
        try {
            conteudo = arquivo.getBytes();
        } catch (IOException ex) {
            throw new BusinessException("Não foi possível ler o arquivo enviado");
        }
        validarAssinatura(tipo, conteudo);
        ArmazenamentoImagensGateway.ImagemEnviada enviada = armazenamento.enviar(conteudo, projetoId);
        try {
            return ImagemMapper.toResponse(imagens.save(new Imagem(projeto, enviada.publicId(), enviada.url(),
                    enviada.formato(), enviada.bytes() == null ? null : String.valueOf(enviada.bytes()),
                    enviada.largura())));
        } catch (RuntimeException ex) {
            armazenamento.remover(enviada.publicId());
            throw ex;
        }
    }

    /**
     * Upload múltiplo. Cada arquivo é validado e enviado de forma independente: um arquivo ruim
     * não derruba os demais, e o retorno informa quais foram enviados e quais falharam.
     * Não é {@code @Transactional}: cada {@link #enviar} já tem a sua transação.
     */
    public UploadLoteResponse enviarVarias(Integer projetoId, List<MultipartFile> arquivosEnviados, Integer tatuadorId) {
        obterProjetoDoTatuador(projetoId, tatuadorId);
        List<MultipartFile> lista = arquivosEnviados == null ? List.of()
                : arquivosEnviados.stream().filter(a -> a != null && !a.isEmpty()).toList();
        if (lista.isEmpty()) throw new BusinessException("Envie ao menos uma imagem");
        if (lista.size() > MAX_ARQUIVOS_POR_ENVIO) {
            throw new BusinessException("Envie no máximo " + MAX_ARQUIVOS_POR_ENVIO + " imagens por vez");
        }
        List<ImagemResponse> enviadas = new ArrayList<>();
        List<UploadLoteResponse.Falha> falhas = new ArrayList<>();
        for (MultipartFile arquivo : lista) {
            String nome = arquivo.getOriginalFilename() == null ? "arquivo" : arquivo.getOriginalFilename();
            try {
                if (!TIPOS_PERMITIDOS.contains(String.valueOf(arquivo.getContentType()).toLowerCase())) {
                    throw new BusinessException("Formato não suportado (use JPG, PNG, WebP ou GIF)");
                }
                if (arquivo.getSize() > MAX_BYTES_POR_ARQUIVO) {
                    throw new BusinessException("O arquivo excede o limite de 10 MB");
                }
                enviadas.add(enviar(projetoId, arquivo, tatuadorId));
            } catch (BusinessException | IntegracaoException ex) {
                falhas.add(new UploadLoteResponse.Falha(nome, ex.getMessage()));
            } catch (RuntimeException ex) {
                falhas.add(new UploadLoteResponse.Falha(nome, "Falha inesperada ao enviar o arquivo"));
            }
        }
        return new UploadLoteResponse(enviadas, falhas);
    }

    /** Conteúdo da imagem para download (Content-Disposition: attachment). */
    @Transactional(readOnly = true)
    public Download baixar(Integer id, Integer tatuadorId) {
        Imagem imagem = obterDoTatuador(id, tatuadorId);
        if (imagem.getUrl() == null || imagem.getUrl().isBlank()) throw new BusinessException("Imagem sem arquivo disponível");
        ImagemResponse resposta = ImagemMapper.toResponse(imagem);
        String base = resposta.nome() == null ? "referencia-" + id : resposta.nome();
        String nome = imagem.getFormato() == null || imagem.getFormato().isBlank() ? base : base + "." + imagem.getFormato();
        return new Download(arquivos.baixar(imagem.getUrl()), nome);
    }

    public record Download(ArquivoRemotoClient.Arquivo arquivo, String nome) {}

    @Transactional(readOnly = true)
    public List<ImagemResponse> listarPorProjeto(Integer projetoId, Integer tatuadorId) {
        obterProjetoDoTatuador(projetoId, tatuadorId);
        // stream().map().toList() converte cada imagem encontrada para seu
        // DTO e reúne o resultado sem alterar a lista original do repository.
        return imagens.findByProjetoIdAndProjeto_Tatuador_IdOrderByCriadoEmDesc(projetoId, tatuadorId).stream()
                .map(ImagemMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ImagemResponse buscar(Integer id, Integer tatuadorId) {
        return ImagemMapper.toResponse(obterDoTatuador(id, tatuadorId));
    }

    @Transactional
    public ImagemResponse criar(ImagemInput input, Integer tatuadorId) {
        if (imagens.existsByPublicId(input.publicId())) {
            throw new BusinessException("publicId de imagem já cadastrado");
        }
        return ImagemMapper.toResponse(imagens.save(new Imagem(obterProjetoDoTatuador(input.projetoId(), tatuadorId),
                input.publicId(), input.url(), input.formato(), input.bytes(), input.larguraAltura())));
    }

    @Transactional
    public ImagemResponse atualizar(Integer id, ImagemInput input, Integer tatuadorId) {
        Imagem imagem = obterDoTatuador(id, tatuadorId);
        if (imagens.existsByPublicIdAndIdNot(input.publicId(), id)) {
            throw new BusinessException("publicId de imagem já cadastrado");
        }
        imagem.vincularProjeto(obterProjetoDoTatuador(input.projetoId(), tatuadorId));
        imagem.atualizar(input.publicId(), input.url(), input.formato(), input.bytes(), input.larguraAltura());
        return ImagemMapper.toResponse(imagem);
    }

    @Transactional
    public void excluir(Integer id, Integer tatuadorId) {
        Imagem imagem = obterDoTatuador(id, tatuadorId);
        String publicId = imagem.getPublicId();
        imagens.delete(imagem);
        imagens.flush();
        armazenamento.remover(publicId);
    }

    private Projeto obterProjetoDoTatuador(Integer id, Integer tatuadorId) {
        return projetos.findByIdAndTatuadorId(id, tatuadorId)
                .orElseThrow(() -> new ResourceNotFoundException("Projeto", id));
    }

    private Imagem obterDoTatuador(Integer id, Integer tatuadorId) {
        return imagens.findByIdAndProjeto_Tatuador_Id(id, tatuadorId)
                .orElseThrow(() -> new ResourceNotFoundException("Imagem", id));
    }

    private void validarAssinatura(String tipo, byte[] conteudo) {
        boolean valido = switch (tipo.toLowerCase()) {
            case "image/png" -> comecaCom(conteudo, new byte[]{
                    (byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A});
            case "image/jpeg" -> comecaCom(conteudo, new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF});
            case "image/gif" -> comecaCom(conteudo, "GIF87a".getBytes(StandardCharsets.US_ASCII))
                    || comecaCom(conteudo, "GIF89a".getBytes(StandardCharsets.US_ASCII));
            case "image/webp" -> comecaCom(conteudo, "RIFF".getBytes(StandardCharsets.US_ASCII))
                    && contemEm(conteudo, "WEBP".getBytes(StandardCharsets.US_ASCII), 8);
            default -> false;
        };
        if (!valido) throw new BusinessException("O conteúdo do arquivo não corresponde ao formato informado");
    }

    private boolean comecaCom(byte[] valor, byte[] prefixo) {
        if (valor.length < prefixo.length) return false;
        for (int i = 0; i < prefixo.length; i++) {
            if (valor[i] != prefixo[i]) return false;
        }
        return true;
    }

    private boolean contemEm(byte[] valor, byte[] trecho, int inicio) {
        if (valor.length < inicio + trecho.length) return false;
        for (int i = 0; i < trecho.length; i++) {
            if (valor[inicio + i] != trecho[i]) return false;
        }
        return true;
    }
}
