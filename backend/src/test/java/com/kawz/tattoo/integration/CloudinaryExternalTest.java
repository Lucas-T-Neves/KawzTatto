package com.kawz.tattoo.integration;

import com.kawz.tattoo.infrastructure.integration.CloudinaryClient;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@ActiveProfiles("test")

@SpringBootTest
class CloudinaryExternalTest {
    @Value("${kawz.integracoes.cloudinary.cloud-name}")
    private String cloud;

    @Value("${kawz.integracoes.cloudinary.api-key}")
    private String key;

    @Value("${kawz.integracoes.cloudinary.api-secret}")
    private String secret;

    @Value("${kawz.integracoes.cloudinary.pasta}")
    private String pasta;

    @Test
    void enviaImagemEArquivoRawERemoveOsDoisAssets() {
        Assumptions.assumeTrue(notBlank(cloud) && notBlank(key) && notBlank(secret),
                "Teste externo pulado: defina as variáveis do Cloudinary na configuração JUnit.");

        CloudinaryClient client = new CloudinaryClient(cloud, key, secret,
                pasta.trim() + "/integration-tests");
        int projectId = Math.abs(UUID.randomUUID().hashCode());
        int anamneseId = Math.abs(UUID.randomUUID().hashCode());
        CloudinaryClient.Enviada image = null;
        CloudinaryClient.Enviada raw = null;
        try {
            image = client.enviar(onePixelPng(), projectId);
            assertThat(image.publicId()).startsWith("projects/" + projectId + "/references/");
            assertThat(image.url()).startsWith("https://");
            assertThat(image.bytes()).isPositive();
            assertThat(image.largura()).isEqualTo(1);
            assertThat(image.altura()).isEqualTo(1);

            raw = client.enviarDocumentoAssinado("%PDF-1.4\nKawz integration test\n".getBytes(StandardCharsets.US_ASCII), anamneseId);
            assertThat(raw.publicId()).contains("/anamneses/");
            assertThat(raw.url()).startsWith("https://");
            assertThat(raw.bytes()).isPositive();
        } finally {
            if (raw != null) client.removerDocumento(raw.publicId());
            if (image != null) client.remover(image.publicId());
        }
    }

    private static boolean notBlank(String value) { return value != null && !value.isBlank(); }
    private static byte[] onePixelPng() {
        return java.util.Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=");
    }
}
