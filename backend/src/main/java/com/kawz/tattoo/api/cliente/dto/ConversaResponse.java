package com.kawz.tattoo.api.cliente.dto;

public record ConversaResponse(Integer clienteId, String url, String status,
                               String origem, String telefone) {}
