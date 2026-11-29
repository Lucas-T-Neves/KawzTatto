package com.kawz.tattoo.api.imagem;

import com.kawz.tattoo.api.imagem.dto.ImagemInput;
import com.kawz.tattoo.api.imagem.dto.ImagemResponse;
import com.kawz.tattoo.application.security.TatuadorAutenticado;
import com.kawz.tattoo.domain.imagem.ImagemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.kawz.tattoo.api.imagem.dto.UploadLoteResponse;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import java.util.List;

@RestController
public class ImagemController {

    private final ImagemService service;
    private final TatuadorAutenticado tatuadorAutenticado;

    public ImagemController(ImagemService service, TatuadorAutenticado tatuadorAutenticado) {
        this.service = service;
        this.tatuadorAutenticado = tatuadorAutenticado;
    }

    @GetMapping("/api/v1/projetos/{projetoId}/imagens")
    public List<ImagemResponse> listarPorProjeto(@PathVariable Integer projetoId) {
        return service.listarPorProjeto(projetoId, tatuadorAutenticado.id());
    }

    /** Upload multipart (campo "arquivo") para o Cloudinary; registra a imagem no projeto. */
    @PostMapping(path = "/api/v1/projetos/{projetoId}/imagens", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ImagemResponse enviar(@PathVariable Integer projetoId,
                                 @RequestParam("arquivo") MultipartFile arquivo) {
        return service.enviar(projetoId, arquivo, tatuadorAutenticado.id());
    }

    /**
     * Upload múltiplo (campo "arquivos", repetido). Responde 201 se todos foram enviados e 207
     * (Multi-Status) se algum falhou; o corpo lista enviadas e falhas por arquivo.
     */
    @PostMapping(path = "/api/v1/projetos/{projetoId}/imagens/lote", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UploadLoteResponse> enviarVarias(@PathVariable Integer projetoId,
                                                           @RequestParam("arquivos") List<MultipartFile> arquivos) {
        UploadLoteResponse resultado = service.enviarVarias(projetoId, arquivos, tatuadorAutenticado.id());
        return ResponseEntity.status(resultado.falhas().isEmpty() ? HttpStatus.CREATED : HttpStatus.MULTI_STATUS)
                .body(resultado);
    }

    @GetMapping("/api/v1/imagens/{id}/download")
    public ResponseEntity<byte[]> baixar(@PathVariable Integer id) {
        var download = service.baixar(id, tatuadorAutenticado.id());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(download.nome()).build().toString())
                .contentType(download.arquivo().tipo())
                .body(download.arquivo().conteudo());
    }

    @GetMapping("/api/v1/imagens/{id}")
    public ImagemResponse buscar(@PathVariable Integer id) {
        return service.buscar(id, tatuadorAutenticado.id());
    }

    @PostMapping("/api/v1/imagens")
    @ResponseStatus(HttpStatus.CREATED)
    public ImagemResponse criar(@Valid @RequestBody ImagemInput input) {
        return service.criar(input, tatuadorAutenticado.id());
    }

    @PutMapping("/api/v1/imagens/{id}")
    public ImagemResponse atualizar(@PathVariable Integer id, @Valid @RequestBody ImagemInput input) {
        return service.atualizar(id, input, tatuadorAutenticado.id());
    }

    @DeleteMapping("/api/v1/imagens/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Integer id) {
        service.excluir(id, tatuadorAutenticado.id());
    }
}
