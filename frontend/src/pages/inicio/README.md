# Tela inicial do estúdio

**Próximos compromissos** apresenta os registros de agenda carregados da API. **Avisos e acompanhamentos** combina os lembretes do dashboard com os acompanhamentos pendentes. Os lembretes levam à ficha do projeto correspondente.

`view/InicioView.jsx` compõe esses painéis. `../../features/editar-registro/view/EditorRegistroView.jsx` renderiza o editor compartilhado das telas autenticadas.

`../../widgets/lembretes-sessoes/view/LembretesSessoesView.jsx` usa o ViewModel de lembretes e exibe os lembretes retornados. Pela regra atual do backend, sessões confirmadas geram lembretes 7 ou 2 dias antes e 15 dias depois da sessão. A função em `../../widgets/lembretes-sessoes/model/ordenarLembretes.js` ordena os avisos pela proximidade da data e define a cor usada na tela. A seleção das sessões que geram aviso fica no backend.

## Modelos compartilhados

- `../../features/editar-registro/model/configuracaoFormulario.js` define campos, etapas e validação dos formulários.
- `model/inicioModel.js` organiza os dados da API para a tela inicial.

## Testes

O fluxo da API não usa as validações do antigo modo de demonstração. O simulador local rejeitava intervalos sobrepostos e confirmações sem sinal pago. Essas duas restrições não foram identificadas nos serviços atuais de agenda. Os testes de respostas 409 e 422 verificam como o frontend informa a recusa da API. A aplicação dessas regras pelo servidor exigiria validação própria no backend.

Na pasta `frontend/`, execute `npm run test:model`. Consulte o [README do frontend](../../../README.md) para a suíte completa.
