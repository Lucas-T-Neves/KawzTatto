package com.kawz.tattoo.api.web;

import java.util.Locale;

/**
 * Converte códigos persistidos ou recebidos em rótulos apresentados pelo frontend.
 * A API aceita os códigos antigos e os rótulos visuais, mas suas respostas não
 * expõem os códigos técnicos em caixa alta.
 */
public final class ApiLabels {
    private ApiLabels() {}

    public static String projetoStatus(String value) {
        return switch (code(value)) {
            case "RASCUNHO" -> "Rascunho";
            case "A_INICIAR", "AINICIAR" -> "A iniciar";
            case "EM_ANDAMENTO", "EMANDAMENTO" -> "Em andamento";
            case "FINALIZADO", "FINALIZADA" -> "Finalizado";
            case "CONCLUIDO", "CONCLUIDA" -> "Concluído";
            case "CANCELADO", "CANCELADA" -> "Cancelado";
            default -> visual(value);
        };
    }

    public static String sessaoStatus(String value) {
        return switch (code(value)) {
            case "A_CONFIRMAR", "ACONFIRMAR", "AGENDADA" -> "A confirmar";
            case "CONFIRMADA" -> "Confirmada";
            case "REALIZADA" -> "Realizada";
            case "REMARCADA" -> "Remarcada";
            case "CANCELADA", "CANCELADO" -> "Cancelada";
            default -> visual(value);
        };
    }

    public static String atividadeTipo(String value) {
        return switch (code(value)) {
            case "TAREFA" -> "Tarefa";
            case "EVENTO" -> "Evento";
            case "SESSAO", "SESSÃO" -> "Sessão";
            case "PROJETO" -> "Projeto";
            default -> visual(value);
        };
    }

    public static String naturezaFinanceira(String value) {
        return switch (code(value)) {
            case "ENTRADA" -> "Entrada";
            case "SAIDA", "SAÍDA" -> "Saída";
            default -> visual(value);
        };
    }

    public static String statusFinanceiro(String value) {
        return switch (code(value)) {
            case "PAGO" -> "Pago";
            case "PENDENTE" -> "Pendente";
            case "CANCELADO", "CANCELADA" -> "Cancelado";
            default -> visual(value);
        };
    }

    public static String statusFollowUp(String value) {
        return switch (code(value)) {
            case "PENDENTE" -> "Pendente";
            case "REALIZADO", "REALIZADA" -> "Realizado";
            case "ADIADO", "ADIADA" -> "Adiado";
            case "CANCELADO", "CANCELADA" -> "Cancelado";
            default -> visual(value);
        };
    }

    private static String code(String value) {
        return value == null ? "" : value.trim().toUpperCase(Locale.ROOT).replace(' ', '_');
    }

    private static String visual(String value) {
        if (value == null || value.isBlank()) return value;
        String text = value.trim().replace('_', ' ').toLowerCase(Locale.ROOT);
        return Character.toUpperCase(text.charAt(0)) + text.substring(1);
    }
}
