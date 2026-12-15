package com.kawz.tattoo.api.anamnese.dto;

import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.Instant;
import java.time.LocalDateTime;

/**
 * Linha da listagem de anamneses de um projeto. {@code status}: READY (PDF gerado) ou PENDING
 * (ainda sem PDF). A geração é síncrona; falhas aparecem como erro na própria chamada de geração.
 */
public record AnamneseResumoResponse(
        Integer id,
        Integer sessaoId,
        Integer projetoId,
        String titulo,
        LocalDateTime sessaoDataHorario,
        String status,
        String pdfUrl,
        String documentoAssinadoUrl,
        @JsonFormat(pattern = "dd/MM/yyyy", timezone = "America/Sao_Paulo") Instant documentoAssinadoEm
        ) {}
