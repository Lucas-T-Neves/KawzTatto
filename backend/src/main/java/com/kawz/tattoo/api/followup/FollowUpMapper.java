package com.kawz.tattoo.api.followup;

import com.kawz.tattoo.api.followup.dto.FollowUpResponse;
import com.kawz.tattoo.api.web.ApiLabels;
import com.kawz.tattoo.domain.followup.FollowUp;


public final class FollowUpMapper {
    private FollowUpMapper() {}

    public static FollowUpResponse toResponse(FollowUp value) {
        return new FollowUpResponse(value.getId(), value.getCliente().getId(), value.getTipoContato(),
                ApiLabels.statusFollowUp(value.getStatusContato()), value.getDataPrevista(), value.getDataRealizacao(),
                value.getDescricaoObservacao(), value.getProximaAcao());
    }
}
