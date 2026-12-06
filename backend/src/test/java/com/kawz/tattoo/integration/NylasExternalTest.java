package com.kawz.tattoo.integration;

import com.kawz.tattoo.infrastructure.integration.NylasCalendarClient;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDateTime;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

@SpringBootTest
@ActiveProfiles("test")
class NylasExternalTest {
    @Value("${kawz.integracoes.nylas.base-url:https://api.us.nylas.com}")
    private String baseUrl;

    @Value("${kawz.integracoes.nylas.api-key:}")
    private String apiKey;

    @Value("${kawz.integracoes.nylas.grant-id:}")
    private String grantId;

    @Value("${kawz.integracoes.nylas.calendar-id:primary}")
    private String calendarId;

    @Value("${kawz.integracoes.nylas.fuso:America/Sao_Paulo}")
    private String fuso;

    @Value("${kawz.integracoes.nylas.duracao-horas:3}")
    private long duracaoHoras;

    @Test
    void agendaDoisEventosComMesmosDadosAtualizaEExcluiAmbos() {
        Assumptions.assumeTrue(notBlank(apiKey) && notBlank(grantId),
                "Teste externo pulado: defina as variáveis do Nylas na configuração JUnit.");

        NylasCalendarClient client = new NylasCalendarClient(
                baseUrl, apiKey, grantId, calendarId, fuso, duracaoHoras);
        LocalDateTime date = LocalDateTime.now().plusDays(30).withHour(10).withMinute(0).withSecond(0).withNano(0);
        String marker = "[kawz-it-" + UUID.randomUUID() + "]";
        String first = null;
        String second = null;
        try {
            first = client.criarEvento(marker, "Mesmo cliente e mesma data", "Kawz integration test", date, 1);
            second = client.criarEvento(marker, "Mesmo cliente e mesma data", "Kawz integration test", date, 1);
            assertThat(first).isNotBlank();
            assertThat(second).isNotBlank().isNotEqualTo(first);

            client.atualizarEvento(first, marker + " updated", "resiliência", "Kawz", date.plusHours(1), 2);
        } finally {
            client.removerEvento(second);
            client.removerEvento(first);
        }
    }

    @Test
    void semCredenciaisPermaneceDesligadoSemCriarEvento() {
        NylasCalendarClient client = new NylasCalendarClient(
                "https://api.us.nylas.com", "", "", "primary", "America/Sao_Paulo", 3);
        assertThat(client.ativo()).isFalse();
        assertThat(client.criarEvento("não deve ser enviado", null, null, LocalDateTime.now())).isNull();
        assertThatCode(() -> client.atualizarEvento(null, null, null, null, LocalDateTime.now()))
                .doesNotThrowAnyException();
    }

    private static boolean notBlank(String value) { return value != null && !value.isBlank(); }
}
