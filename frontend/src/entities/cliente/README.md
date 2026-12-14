# Clientes e WhatsApp

`repository/RepositorioCliente.js` acessa os endpoints. `model/mapeadorCliente.js` converte os dados da API e do formulário. `viewmodel/useDadosClientesViewModel.js` controla a lista paginada, a ficha e as operações de cadastro, edição e exclusão.

[`../../pages/detalhes-cliente/view/DetalhesClienteView.jsx`](../../pages/detalhes-cliente/view/DetalhesClienteView.jsx) compõe a ficha, suas abas e os cards de sessões, projetos, acompanhamentos e pagamentos. A [AreaAutenticada](../../app/view/AreaAutenticada.jsx) fornece os registros carregados e conecta as ações aos formulários e à navegação compartilhados.

## Conversa com o cliente

- `../../features/iniciar-conversa/model/obterConversa.js` consulta `GET /api/v1/clientes/{id}/conversa` via Axios com o JWT e verifica a URL retornada.
- `../../features/iniciar-conversa/viewmodel/useConversaViewModel.js` carrega o destino ao abrir a ficha e atualiza a consulta se o cadastro mudar.
- `../../features/iniciar-conversa/view/BotaoConversa.jsx` abre o destino em uma nova aba. Quando o backend indica que não há conversa configurada, orienta cadastrar um telefone com DDD.

O cadastro tem o campo **Telefone / WhatsApp**. O backend prioriza esse número e usa `linkConversa` como alternativa quando houver um link salvo. O formulário preserva esse valor em edições de clientes existentes. A composição de Dados pessoais e Preferências fica em [`../../features/editar-registro/model/configuracaoFormulario.js`](../../features/editar-registro/model/configuracaoFormulario.js).
