# Clientes e WhatsApp

`model/ApiClientRepository.js` converte os dados do formulário para a API e adapta as respostas de clientes. `viewmodel/useApiClientsViewModel.js` controla a lista paginada, a ficha e as operações de cadastro, edição e exclusão.

[`view/ClientDetailView.jsx`](view/ClientDetailView.jsx) compõe a ficha, suas abas e os cards de sessões, projetos, acompanhamentos e pagamentos. A [Workspace](../../views/Workspace.jsx) fornece os registros carregados e conecta as ações aos formulários e à navegação compartilhados.

## Conversa com o cliente

- `model/conversationGateway.js` consulta `GET /api/v1/clientes/{id}/conversa` via Axios com o JWT e verifica a URL retornada.
- `viewmodel/useConversationViewModel.js` carrega o destino ao abrir a ficha e atualiza a consulta se o cadastro mudar.
- `view/ConversationButton.jsx` abre o destino em uma nova aba. Quando o backend indica que não há conversa configurada, orienta cadastrar um telefone com DDD.

O cadastro tem o campo **Telefone / WhatsApp**. O backend prioriza esse número e usa `linkConversa` como alternativa quando houver um link salvo. O formulário preserva esse valor em edições de clientes existentes. A composição de Dados pessoais e Preferências fica em [`formConfiguration.js`](../studio/model/formConfiguration.js).
