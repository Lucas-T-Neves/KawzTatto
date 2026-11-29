package com.kawz.tattoo.infrastructure.integration;

import com.kawz.tattoo.domain.exception.IntegracaoException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.net.URI;

/**
 * Baixa arquivos já hospedados (Cloudinary, APITemplate) para que o backend possa entregá-los
 * com {@code Content-Disposition: attachment}. O atributo {@code download} do HTML é ignorado
 * em URLs de outra origem, por isso o download passa pelo backend.
 *
 * <p>Só aceita URLs https guardadas no banco (nunca uma URL informada pelo cliente da API).</p>
 */
@Component
public class ArquivoRemotoClient {
    public record Arquivo(byte[] conteudo, MediaType tipo) {}

    private final RestClient http;

    public ArquivoRemotoClient() {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5_000);
        factory.setReadTimeout(30_000);
        this.http = RestClient.builder().requestFactory(factory).build();
    }

    public Arquivo baixar(String url) {
        URI uri;
        try {
            uri = URI.create(url);
        } catch (RuntimeException ex) {
            throw new IntegracaoException("URL do arquivo inválida", ex);
        }
        if (!"https".equalsIgnoreCase(uri.getScheme()) && !"http".equalsIgnoreCase(uri.getScheme())) {
            throw new IntegracaoException("URL do arquivo inválida");
        }
        try {
            var resposta = http.get().uri(uri).retrieve().toEntity(byte[].class);
            byte[] corpo = resposta.getBody();
            if (corpo == null || corpo.length == 0) throw new IntegracaoException("O arquivo está vazio ou indisponível");
            MediaType tipo = resposta.getHeaders().getContentType();
            return new Arquivo(corpo, tipo == null ? MediaType.APPLICATION_OCTET_STREAM : tipo);
        } catch (RestClientException ex) {
            throw new IntegracaoException("Não foi possível baixar o arquivo", ex);
        }
    }
}
