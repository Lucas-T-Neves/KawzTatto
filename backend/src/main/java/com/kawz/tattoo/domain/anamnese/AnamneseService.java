package com.kawz.tattoo.domain.anamnese;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kawz.tattoo.api.anamnese.AnamneseMapper;
import com.kawz.tattoo.api.anamnese.dto.AnamneseInput;
import com.kawz.tattoo.api.anamnese.dto.AnamneseResponse;
import com.kawz.tattoo.api.anamnese.dto.AnamneseResumoResponse;
import com.kawz.tattoo.domain.projeto.ProjetoRepository;
import com.kawz.tattoo.infrastructure.integration.ArquivoRemotoClient;
import java.util.List;
import com.kawz.tattoo.domain.exception.BusinessException;
import com.kawz.tattoo.domain.exception.DocumentoAssinadoInvalidoException;
import com.kawz.tattoo.domain.exception.ResourceNotFoundException;
import com.kawz.tattoo.domain.sessao.Sessao;
import com.kawz.tattoo.domain.sessao.SessaoRepository;
import com.kawz.tattoo.infrastructure.integration.ApiTemplateClient;
import com.kawz.tattoo.infrastructure.integration.CloudinaryClient;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class AnamneseService {
    private final AnamneseRepository anamneses;
    private final SessaoRepository sessoes;
    private final ObjectMapper json;
    private final ApiTemplateClient apiTemplate;
    private final CloudinaryClient cloudinary;
    private final ProjetoRepository projetos;
    private final ArquivoRemotoClient arquivos;

    public AnamneseService(AnamneseRepository anamneses, SessaoRepository sessoes, ObjectMapper json,
                           ApiTemplateClient apiTemplate, CloudinaryClient cloudinary,
                           ProjetoRepository projetos, ArquivoRemotoClient arquivos) {
        this.anamneses = anamneses;
        this.sessoes = sessoes;
        this.json = json;
        this.apiTemplate = apiTemplate;
        this.cloudinary = cloudinary;
        this.projetos = projetos;
        this.arquivos = arquivos;
    }

    @Transactional(readOnly = true)
    public AnamneseResponse buscarPorSessao(Integer sessaoId, Integer tatuadorId) {
        return AnamneseMapper.toResponse(obterPorSessao(sessaoId, tatuadorId), json);
    }

    @Transactional(readOnly = true)
    public AnamneseResponse buscar(Integer id, Integer tatuadorId) {
        return AnamneseMapper.toResponse(obterDoTatuador(id, tatuadorId), json);
    }

    /** Todas as anamneses das sessões do projeto, em uma consulta só (autorizado pelo dono do projeto). */
    @Transactional(readOnly = true)
    public List<AnamneseResumoResponse> listarPorProjeto(Integer projetoId, Integer tatuadorId) {
        projetos.findByIdAndTatuadorId(projetoId, tatuadorId)
                .orElseThrow(() -> new ResourceNotFoundException("Projeto", projetoId));
        return anamneses.findBySessao_Projeto_IdAndSessao_Projeto_Tatuador_IdOrderBySessao_DataHorarioDesc(projetoId, tatuadorId)
                .stream().map(AnamneseMapper::toResumo).toList();
    }

    /** Conteúdo do PDF gerado, para entrega com Content-Disposition: attachment. */
    @Transactional(readOnly = true)
    public Download baixar(Integer id, Integer tatuadorId) {
        Anamnese value = obterDoTatuador(id, tatuadorId);
        String url = value.getPdfUrl();
        if (url == null || url.isBlank()) throw new BusinessException("O PDF desta anamnese ainda não foi gerado.");
        return new Download(arquivos.baixar(url), "anamnese-" + id + ".pdf");
    }

    /** Conteúdo do PDF manual/assinado, separado do PDF gerado automaticamente. */
    @Transactional(readOnly = true)
    public Download baixarDocumentoAssinado(Integer id, Integer tatuadorId) {
        Anamnese value = obterDoTatuador(id, tatuadorId);
        String url = value.getDocumentoAssinadoUrl();
        if (url == null || url.isBlank()) {
            throw new BusinessException("Esta anamnese ainda não possui PDF manual.");
        }
        String nome = value.getDocumentoAssinadoNome();
        if (nome == null || nome.isBlank()) nome = "anamnese-assinada-" + id + ".pdf";
        return new Download(arquivos.baixar(url), nome);
    }

    public record Download(ArquivoRemotoClient.Arquivo arquivo, String nome) {}

    @Transactional
    public AnamneseResponse criar(Integer sessaoId, AnamneseInput input, Integer tatuadorId) {
        Sessao sessao = obterSessao(sessaoId, tatuadorId);
        if ("CANCELADA".equalsIgnoreCase(sessao.getStatusSessao())) {
            throw new BusinessException("Não é possível criar anamnese para uma sessão cancelada.");
        }
        if (anamneses.findBySessaoIdAndSessao_Projeto_Tatuador_Id(sessaoId, tatuadorId).isPresent()) {
            throw new BusinessException("A sessão já possui uma anamnese.");
        }
        return AnamneseMapper.toResponse(anamneses.save(AnamneseMapper.toEntity(input, sessao, json)), json);
    }

    @Transactional
    public void excluir(Integer id, Integer tatuadorId) { anamneses.delete(obterDoTatuador(id, tatuadorId)); }

    @Transactional
    public AnamneseResponse gerarPdf(Integer id, Integer tatuadorId) {
        Anamnese value = obterDoTatuador(id, tatuadorId);
        var cliente = value.getSessao().getProjeto().getCliente();
        Map<String, Object> dados = new LinkedHashMap<>();
        dados.put("logo_url", value.getLogoUrl());
        dados.put("nome", first(value.getNome(), cliente.getNome()));
        dados.put("data_nascimento", value.getDataNascimento());
        dados.put("ocupacao", value.getOcupacao());
        dados.put("telefone", first(value.getTelefone(), cliente.getTelefone()));
        dados.put("whatsapp", value.getWhatsapp());
        dados.put("endereco", value.getEndereco());
        dados.put("rg", value.getRg());
        dados.put("cpf", first(value.getCpf(), cliente.getCpf()));
        dados.put("saude", jsonMap(value.getSaudeJson()));
        dados.put("data_assinatura", value.getDataAssinatura());
        dados.put("assinatura_url", value.getAssinaturaUrl());
        dados.put("procedimento", procedimentoParaPdf(value));
        Map<String, Object> sessaoDados = new LinkedHashMap<>();
        sessaoDados.put("id", value.getSessao().getId());
        sessaoDados.put("data_horario", value.getSessao().getDataHorario());
        dados.put("sessao", sessaoDados);
        Map<String, Object> projetoDados = new LinkedHashMap<>();
        projetoDados.put("id", value.getSessao().getProjeto().getId());
        dados.put("projeto", projetoDados);
        dados.replaceAll((chave, valor) ->
                (valor == null  ? "" : valor));
        ApiTemplateClient.PdfGerado pdf = apiTemplate.gerarAnamnese(dados);
        value.registrarPdf(pdf.downloadUrl(), pdf.transactionRef());
        return AnamneseMapper.toResponse(value, json);
    }

    @Transactional
    public AnamneseResponse enviarDocumentoAssinado(Integer id, MultipartFile arquivo, Integer tatuadorId) {
        Anamnese value = obterDoTatuador(id, tatuadorId);
        if (arquivo == null || arquivo.isEmpty()) throw new DocumentoAssinadoInvalidoException("Envie um arquivo PDF.");
        if (!MediaType.APPLICATION_PDF_VALUE.equalsIgnoreCase(arquivo.getContentType())) throw new DocumentoAssinadoInvalidoException("O documento assinado deve ser um PDF.");
        String nomeOriginal = arquivo.getOriginalFilename();
        if (nomeOriginal == null || !nomeOriginal.toLowerCase(java.util.Locale.ROOT).endsWith(".pdf")) {
            throw new DocumentoAssinadoInvalidoException("O arquivo deve possuir extensão .pdf.");
        }
        if (arquivo.getSize() > 10L * 1024 * 1024) throw new DocumentoAssinadoInvalidoException("O PDF assinado deve ter no máximo 10 MB.");
        try {
            byte[] bytes = arquivo.getBytes();
            if (!comecaCom(bytes, "%PDF-".getBytes(java.nio.charset.StandardCharsets.US_ASCII))) {
                throw new DocumentoAssinadoInvalidoException("O conteúdo do arquivo não corresponde a um PDF.");
            }
            String antigoPublicId = value.getDocumentoAssinadoPublicId();
            CloudinaryClient.Enviada enviado = cloudinary.enviarDocumentoAssinado(bytes, id);
            value.registrarDocumentoAssinado(enviado.url(), enviado.publicId(), nomeOriginal, arquivo.getContentType(), arquivo.getSize(), Instant.now());
            if (antigoPublicId != null && !antigoPublicId.equals(enviado.publicId())) {
                cloudinary.removerDocumento(antigoPublicId);
            }
            return AnamneseMapper.toResponse(value, json);
        } catch (IOException ex) { throw new DocumentoAssinadoInvalidoException("Não foi possível ler o PDF assinado.", ex); }
    }

    private boolean comecaCom(byte[] valor, byte[] prefixo) {
        if (valor.length < prefixo.length) return false;
        for (int i = 0; i < prefixo.length; i++) if (valor[i] != prefixo[i]) return false;
        return true;
    }

    @Transactional
    public void excluirDocumentoAssinado(Integer id, Integer tatuadorId) {
        Anamnese value = obterDoTatuador(id, tatuadorId);
        String publicId = value.getDocumentoAssinadoPublicId();
        value.removerDocumentoAssinado();
        cloudinary.removerDocumento(publicId);
    }

    private String first(String current, String fallback) { return current == null || current.isBlank() ? fallback : current; }
    private Map<String, Object> procedimentoParaPdf(Anamnese value) {
        Map<String, Object> procedimento = new LinkedHashMap<>();
        procedimento.putAll(jsonMap(value.getProcedimentoJson()));
        var sessao = value.getSessao();
        var caracteristicas = sessao.getProjeto().getCaracteristicas();
        procedimento.put("local", caracteristicas == null ? "" : first(caracteristicas.getLocalizacaoCorpo(), ""));
        procedimento.put("data", sessao.getDataHorario() == null
                ? ""
                : sessao.getDataHorario().toLocalDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")));
        return procedimento;
    }
    private Map<String, Object> jsonMap(String value) {
        if (value == null || value.isBlank()) return Map.of();
        try { return json.readValue(value, Map.class); } catch (Exception ex) { return Map.of(); }
    }
    private Sessao obterSessao(Integer id, Integer tatuadorId) {
        return sessoes.findByIdAndProjeto_Tatuador_Id(id, tatuadorId).orElseThrow(() -> new ResourceNotFoundException("Sessão", id));
    }
    private Anamnese obterPorSessao(Integer id, Integer tatuadorId) {
        return anamneses.findBySessaoIdAndSessao_Projeto_Tatuador_Id(id, tatuadorId).orElseThrow(() -> new ResourceNotFoundException("Anamnese da sessão", id));
    }
    private Anamnese obterDoTatuador(Integer id, Integer tatuadorId) {
        return anamneses.findByIdAndSessao_Projeto_Tatuador_Id(id, tatuadorId).orElseThrow(() -> new ResourceNotFoundException("Anamnese", id));
    }
}
