package com.kawz.tattoo.api.anamnese;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kawz.tattoo.api.anamnese.dto.AnamneseInput;
import com.kawz.tattoo.api.anamnese.dto.AnamneseResponse;
import com.kawz.tattoo.api.anamnese.dto.AnamneseResumoResponse;
import com.kawz.tattoo.domain.anamnese.Anamnese;
import com.kawz.tattoo.domain.sessao.Sessao;

import java.time.LocalDate;

public final class AnamneseMapper {
    private AnamneseMapper() {}

    public static AnamneseResponse toResponse(Anamnese value, ObjectMapper json) {
        Sessao sessao = value.getSessao();
        return new AnamneseResponse(value.getId(), sessao.getId(), sessao.getProjeto().getId(),
                sessao.getProjeto().getCliente().getId(), value.getLogoUrl(), value.getNome(),
                value.getDataNascimento(), value.getOcupacao(), value.getTelefone(), value.getWhatsapp(),
                value.getEndereco(), value.getRg(), value.getCpf(),
                read(json, value.getSaudeJson(), AnamneseInput.SaudeInput.class),
                value.getDataAssinatura(), value.getAssinaturaUrl(),
                value.getPdfUrl(), value.getTransactionRef(), value.getDocumentoAssinadoUrl(),
                value.getDocumentoAssinadoPublicId(), value.getDocumentoAssinadoNome(),
                value.getDocumentoAssinadoMime(), value.getDocumentoAssinadoBytes(),
                value.getDocumentoAssinadoEm(), value.getDadosSaude(), value.getPreparacaoTatuagem(),
                read(json, value.getProcedimentoJson(), AnamneseInput.ProcedimentoInput.class));
    }

    public static AnamneseResumoResponse toResumo(Anamnese value) {
        Sessao sessao = value.getSessao();
        String pdf = value.getPdfUrl();
        String titulo = "Anamnese · " + (value.getNome() == null || value.getNome().isBlank()
                ? sessao.getProjeto().getCliente().getNome() : value.getNome());
        return new AnamneseResumoResponse(value.getId(), sessao.getId(), sessao.getProjeto().getId(), titulo,
                sessao.getDataHorario(), pdf == null || pdf.isBlank() ? "PENDING" : "READY", pdf,
                value.getDocumentoAssinadoUrl(), value.getDocumentoAssinadoEm());
    }

    public static Anamnese toEntity(AnamneseInput input, Sessao sessao, ObjectMapper json) {
        Anamnese value = new Anamnese(sessao, input.dadosSaude(), input.preparacaoTatuagem());
        preencher(value, comDadosDaSessao(input, sessao), json);
        return value;
    }

    private static AnamneseInput comDadosDaSessao(AnamneseInput input, Sessao sessao) {
        AnamneseInput.ProcedimentoInput procedimento = input.procedimento();
        String observacoes = procedimento == null ? null : procedimento.observacoes();
        String profissional = procedimento == null ? null : procedimento.profissional();
        String local = sessao.getProjeto().getCaracteristicas().getLocalizacaoCorpo();
        LocalDate data = sessao.getDataHorario() == null ? null : sessao.getDataHorario().toLocalDate();
        return new AnamneseInput(input.logoUrl(), input.nome(), input.dataNascimento(), input.ocupacao(),
                input.telefone(), input.whatsapp(), input.endereco(), input.rg(), input.cpf(), input.saude(),
                input.dataAssinatura(), input.assinaturaUrl(),
                new AnamneseInput.ProcedimentoInput(local, observacoes, profissional, data),
                input.dadosSaude(), input.preparacaoTatuagem());
    }

    public static void preencher(Anamnese value, AnamneseInput input, ObjectMapper json) {
        value.preencher(input.logoUrl(), input.nome(), input.dataNascimento(), input.ocupacao(),
                input.telefone(), input.whatsapp(), input.endereco(), input.rg(), input.cpf(),
                write(json, input.saude()), input.dataAssinatura(), input.assinaturaUrl(),
                write(json, input.procedimento()), input.dadosSaude(), input.preparacaoTatuagem());
    }

    private static <T> T read(ObjectMapper json, String value, Class<T> type) {
        if (value == null || value.isBlank()) return null;
        try { return json.readValue(value, type); }
        catch (JsonProcessingException ex) { return null; }
    }

    private static String write(ObjectMapper json, Object value) {
        if (value == null) return null;
        try { return json.writeValueAsString(value); }
        catch (JsonProcessingException ex) { throw new IllegalArgumentException("Não foi possível serializar os dados da anamnese", ex); }
    }
}
