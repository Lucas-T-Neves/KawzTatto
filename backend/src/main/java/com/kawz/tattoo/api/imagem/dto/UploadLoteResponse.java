package com.kawz.tattoo.api.imagem.dto;

import java.util.List;

/** Resultado de um upload múltiplo: o que foi enviado e o que falhou (com o motivo, por arquivo). */
public record UploadLoteResponse(List<ImagemResponse> enviadas, List<Falha> falhas) {
    public record Falha(String arquivo, String motivo) {}
}
