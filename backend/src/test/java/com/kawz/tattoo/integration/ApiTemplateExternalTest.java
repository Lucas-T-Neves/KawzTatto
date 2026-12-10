package com.kawz.tattoo.integration;

import com.kawz.tattoo.infrastructure.integration.ApiTemplateClient;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.LinkedHashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** Teste externo real do APITemplate para o PDF exclusivo da anamnese. */
@ActiveProfiles("test")

@SpringBootTest
class ApiTemplateExternalTest {
    @Value("${kawz.integracoes.apitemplate.base-url}")
    private String baseUrl;

    @Value("${kawz.integracoes.apitemplate.api-key}")
    private String apiKey;

    @Value("${kawz.integracoes.apitemplate.template-id}")
    private String templateId;

    @Test
    void geraEBaixaPdfRealDaAnamnese() throws Exception {
        Assumptions.assumeTrue(notBlank(apiKey) && notBlank(templateId),
                "Teste externo pulado: defina APITEMPLATE_API_KEY e APITEMPLATE_TEMPLATE_ID na configuração JUnit.");

        ApiTemplateClient client = new ApiTemplateClient(baseUrl, apiKey, templateId);
        ApiTemplateClient.PdfGerado pdf = client.gerarAnamnese(dadosDeAnamnese());

        assertThat(pdf.downloadUrl()).isNotBlank().startsWith("http");
        assertThat(pdf.transactionRef()).isNotBlank();

        HttpResponse<byte[]> download = HttpClient.newHttpClient().send(
                HttpRequest.newBuilder(URI.create(pdf.downloadUrl())).GET().build(),
                HttpResponse.BodyHandlers.ofByteArray());
        assertThat(download.statusCode()).isBetween(200, 299);
        assertThat(download.body()).isNotEmpty();
    }

    private static Map<String, Object> dadosDeAnamnese() {
        Map<String, Object> saude = new LinkedHashMap<>();
        saude.put("tratamento_medico", false);
        saude.put("cirurgia_recente", false);
        saude.put("alergia", false);
        saude.put("gestante", false);
        saude.put("amamentando", false);
        saude.put("diabetes", false);
        saude.put("outro_problema", "");

        Map<String, Object> procedimento = new LinkedHashMap<>();
        procedimento.put("local", "Antebraço direito");
        procedimento.put("observacoes", "Teste de integração APITemplate");
        procedimento.put("profissional", "Kawz Integration Test");
        procedimento.put("data", "28/11/2026");

        Map<String, Object> dados = new LinkedHashMap<>();
        dados.put("logo_url", "");
        dados.put("nome", "Kawz Integration Test");
        dados.put("data_nascimento", "01/01/1990");
        dados.put("ocupacao", "Teste de integração");
        dados.put("telefone", "11999999999");
        dados.put("whatsapp", true);
        dados.put("endereco", "Endereço de teste");
        dados.put("rg", "00.000.000-0");
        dados.put("cpf", "000.000.000-00");
        dados.put("saude", saude);
        dados.put("data_assinatura", "28/11/2026");
        dados.put("assinatura_url", "");
        dados.put("procedimento", procedimento);
        return dados;
    }

    private static boolean notBlank(String value) {
        return value != null && !value.isBlank();
    }
}
