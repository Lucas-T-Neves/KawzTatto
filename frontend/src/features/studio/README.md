# Tela inicial do estúdio

**Próximos compromissos** apresenta os registros de agenda carregados da API. **Avisos e acompanhamentos** combina os lembretes do dashboard com os acompanhamentos pendentes. Os lembretes levam à ficha do projeto correspondente.

`view/HomeView.jsx` compõe esses painéis. `view/StudioEditorDialog.jsx` renderiza o editor compartilhado das telas autenticadas.

`view/SessionReminders.jsx` consulta `GET /api/v1/dashboard` e exibe os lembretes retornados. Pela regra atual do backend, sessões confirmadas geram lembretes 7 ou 2 dias antes e 15 dias depois da sessão. A função em `model/sessionReminders.js` ordena os avisos pela proximidade da data e define a cor usada na tela. A seleção das sessões que geram aviso fica no backend.

## Modelos compartilhados

- `model/formConfiguration.js` define campos, etapas e validação dos formulários.
- `model/studioDashboard.js` contém projeções auxiliares usadas na tela inicial e no fluxo local legado.
- `LocalStudioRepository.js` e `useStudioViewModel.js` mantêm o fluxo legado de armazenamento local. A área autenticada carrega seus registros da API.

## Testes

Na pasta `frontend/`, execute `node --test "src/features/studio/model/*.test.js"`. Consulte o [README do frontend](../../../README.md) para a suíte completa.
