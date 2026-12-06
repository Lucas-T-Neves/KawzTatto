package com.kawz.tattoo.api.movimentacao;

import com.kawz.tattoo.api.movimentacao.dto.MovimentacaoResponse;
import com.kawz.tattoo.api.web.ApiLabels;
import com.kawz.tattoo.domain.movimentacao.MovimentacaoFinanceira;


public final class MovimentacaoMapper {
    private MovimentacaoMapper() {}

    public static MovimentacaoResponse toResponse(MovimentacaoFinanceira value) {
        return new MovimentacaoResponse(value.getId(), value.getProjeto().getId(), ApiLabels.naturezaFinanceira(value.getNaturezaTransacao()),
                value.getCategoria(), value.getDataOcorrencia(), value.getValorMonetario(),
                value.getFormaPagamento(), ApiLabels.statusFinanceiro(value.getStatusPagamento()));
    }
}
