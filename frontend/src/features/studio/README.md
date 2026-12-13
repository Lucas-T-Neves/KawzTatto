# Tela inicial do estúdio

**Próximos compromissos** apresenta os registros de agenda carregados da API. **Avisos e acompanhamentos** combina os lembretes do dashboard com os acompanhamentos pendentes. Os lembretes levam à ficha do projeto correspondente.

`view/HomeView.jsx` compõe esses painéis. `view/StudioEditorDialog.jsx` renderiza o editor compartilhado das telas autenticadas.

`view/SessionReminders.jsx` consulta `GET /api/v1/dashboard` e exibe os lembretes retornados. Pela regra atual do backend, sessões confirmadas geram lembretes 7 ou 2 dias antes e 15 dias depois da sessão. A função em `model/sessionReminders.js` ordena os avisos pela proximidade da data e define a cor usada na tela. A seleção das sessões que geram aviso fica no backend.

## Modelos compartilhados

- `model/formConfiguration.js` define campos, etapas e validação dos formulários.
- `model/studioDashboard.js` organiza os dados da API para a tela inicial.

## Testes

O fluxo da API não usa as validações do antigo modo de demonstração. O simulador local rejeitava intervalos sobrepostos e confirmações sem sinal pago. Essas duas restrições não foram identificadas nos serviços atuais de agenda. Os testes de respostas 409 e 422 verificam como o frontend informa a recusa da API. A aplicação dessas regras pelo servidor exigiria validação própria no backend.

Na pasta `frontend/`, execute `node --test "src/features/studio/model/*.test.js"`. Consulte o [README do frontend](../../../README.md) para a suíte completa.
