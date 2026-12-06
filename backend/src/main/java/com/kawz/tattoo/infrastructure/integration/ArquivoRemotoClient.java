package com.kawz.tattoo.infrastructure.integration;

import com.kawz.tattoo.domain.exception.IntegracaoException;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.net.InetAddress;
import java.net.URI;
import java.io.ByteArrayOutputStream;
import java.io.IOException;

/**
 * Baixa arquivos já hospedados (Cloudinary, APITemplate) para que o backend possa entregá-los
 * com {@code Content-Disposition: attachment}. O atributo {@code download} do HTML é ignorado
 * em URLs de outra origem, por isso o download passa pelo backend.
 *
 * <p>A URL vem de um registro autorizado, mas ainda é tratada como entrada não confiável:
 * somente HTTPS público é aceito e o corpo é limitado antes de ser devolvido.</p>
 */
@Component
public class ArquivoRemotoClient {
    private static final long MAX_DOWNLOAD_BYTES = 10L * 1024 * 1024;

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
        if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null || destinoPrivado(uri.getHost())) {
            throw new IntegracaoException("URL do arquivo inválida");
        }
        try {
            return http.get().uri(uri).exchange((request, resposta) -> {
                if (!resposta.getStatusCode().is2xxSuccessful()) {
                    throw new IntegracaoException("O arquivo está indisponível");
                }
                long tamanhoDeclarado = resposta.getHeaders().getContentLength();
                if (tamanhoDeclarado > MAX_DOWNLOAD_BYTES) {
                    throw new IntegracaoException("O arquivo remoto excede o limite de 10 MB");
                }
                byte[] corpo = lerLimitado(resposta.getBody());
                if (corpo.length == 0) throw new IntegracaoException("O arquivo está vazio ou indisponível");
                MediaType tipo = resposta.getHeaders().getContentType();
                return new Arquivo(corpo, tipo == null ? MediaType.APPLICATION_OCTET_STREAM : tipo);
            });
        } catch (RestClientException ex) {
            throw new IntegracaoException("Não foi possível baixar o arquivo", ex);
        }
    }

    private byte[] lerLimitado(java.io.InputStream entrada) {
        if (entrada == null) throw new IntegracaoException("O arquivo está vazio ou indisponível");
        try (entrada; var saida = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            long total = 0;
            int lidos;
            while ((lidos = entrada.read(buffer)) != -1) {
                total += lidos;
                if (total > MAX_DOWNLOAD_BYTES) {
                    throw new IntegracaoException("O arquivo remoto excede o limite de 10 MB");
                }
                saida.write(buffer, 0, lidos);
            }
            return saida.toByteArray();
        } catch (IOException ex) {
            throw new IntegracaoException("Não foi possível baixar o arquivo", ex);
        }
    }

    private boolean destinoPrivado(String host) {
        try {
            for (InetAddress endereco : InetAddress.getAllByName(host)) {
                if (endereco.isAnyLocalAddress() || endereco.isLoopbackAddress()
                        || endereco.isLinkLocalAddress() || endereco.isSiteLocalAddress()
                        || endereco.isMulticastAddress()) {
                    return true;
                }
            }
            return false;
        } catch (Exception ex) {
            return true;
        }
    }
}
