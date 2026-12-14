# Como ler o frontend do Kawz Tattoo

## Comece pela tela

Cada pasta em `src/pages/` contém quatro arquivos com o mesmo nome de tela. A **View** monta a interface, o **ViewModel** conecta os dados e as ações, o **Model** contém regras e o **CSS Module** define os estilos locais. Os hooks começam com `use` por convenção do React.

| Tela | View | ViewModel | Model | Estilos |
| --- | --- | --- | --- | --- |
| inicio | [InicioView.jsx](src/pages/inicio/view/InicioView.jsx) | [useInicioViewModel.js](src/pages/inicio/viewmodel/useInicioViewModel.js) | [inicioModel.js](src/pages/inicio/model/inicioModel.js) | [InicioView.module.css](src/pages/inicio/view/InicioView.module.css) |
| financeiro | [FinanceiroView.jsx](src/pages/financeiro/view/FinanceiroView.jsx) | [useFinanceiroViewModel.js](src/pages/financeiro/viewmodel/useFinanceiroViewModel.js) | [financeiroModel.js](src/pages/financeiro/model/financeiroModel.js) | [FinanceiroView.module.css](src/pages/financeiro/view/FinanceiroView.module.css) |
| agenda | [AgendaView.jsx](src/pages/agenda/view/AgendaView.jsx) | [useAgendaViewModel.js](src/pages/agenda/viewmodel/useAgendaViewModel.js) | [agendaModel.js](src/pages/agenda/model/agendaModel.js) | [AgendaView.module.css](src/pages/agenda/view/AgendaView.module.css) |
| clientes | [ClientesView.jsx](src/pages/clientes/view/ClientesView.jsx) | [useClientesViewModel.js](src/pages/clientes/viewmodel/useClientesViewModel.js) | [clientesModel.js](src/pages/clientes/model/clientesModel.js) | [ClientesView.module.css](src/pages/clientes/view/ClientesView.module.css) |
| projetos | [ProjetosView.jsx](src/pages/projetos/view/ProjetosView.jsx) | [useProjetosViewModel.js](src/pages/projetos/viewmodel/useProjetosViewModel.js) | [projetosModel.js](src/pages/projetos/model/projetosModel.js) | [ProjetosView.module.css](src/pages/projetos/view/ProjetosView.module.css) |
| acesso | [AcessoView.jsx](src/pages/acesso/view/AcessoView.jsx) | [useAcessoViewModel.js](src/pages/acesso/viewmodel/useAcessoViewModel.js) | [acessoModel.js](src/pages/acesso/model/acessoModel.js) | [AcessoView.module.css](src/pages/acesso/view/AcessoView.module.css) |
| detalhes-cliente | [DetalhesClienteView.jsx](src/pages/detalhes-cliente/view/DetalhesClienteView.jsx) | [useDetalhesClienteViewModel.js](src/pages/detalhes-cliente/viewmodel/useDetalhesClienteViewModel.js) | [detalhesClienteModel.js](src/pages/detalhes-cliente/model/detalhesClienteModel.js) | [DetalhesClienteView.module.css](src/pages/detalhes-cliente/view/DetalhesClienteView.module.css) |
| detalhes-projeto | [DetalhesProjetoView.jsx](src/pages/detalhes-projeto/view/DetalhesProjetoView.jsx) | [useDetalhesProjetoViewModel.js](src/pages/detalhes-projeto/viewmodel/useDetalhesProjetoViewModel.js) | [detalhesProjetoModel.js](src/pages/detalhes-projeto/model/detalhesProjetoModel.js) | [DetalhesProjetoView.module.css](src/pages/detalhes-projeto/view/DetalhesProjetoView.module.css) |

### Exemplo de leitura em Clientes

1. [App](src/app/App.jsx) mantém a sessão. [Rotas](src/app/router/Rotas.jsx) associa a URL à área autenticada.
2. [ClientesView](src/pages/clientes/view/ClientesView.jsx) usa [useClientesViewModel](src/pages/clientes/viewmodel/useClientesViewModel.js) para controlar a pesquisa e o filtro. [clientesModel](src/pages/clientes/model/clientesModel.js) filtra os registros da página recebida. [ListaRegistros](src/widgets/lista-registros/view/ListaRegistros.jsx) desenha os controles e a paginação.
3. A entidade [useDadosClientesViewModel](src/entities/cliente/viewmodel/useDadosClientesViewModel.js) mantém lista e ficha sincronizadas com o servidor. O [mapeador](src/entities/cliente/model/mapeadorCliente.js) converte os campos. O [repositório](src/entities/cliente/repository/RepositorioCliente.js) usa o [cliente HTTP](src/shared/api/clienteHttp.js) para chamar a API.
4. Ao cadastrar ou editar, o [editor compartilhado](src/features/editar-registro/view/EditorRegistroView.jsx) usa os [campos e validadores de cliente](src/features/editar-registro/model/formularios/clienteModel.js). Para mudar o cadastro de projeto, abra [projetoModel](src/features/editar-registro/model/formularios/projetoModel.js).

### Onde colocar código novo

- **app** mantém sessão, rotas e coordenação dos módulos. O [ViewModel da área autenticada](src/app/viewmodel/useAreaAutenticadaViewModel.js) compartilha dados entre telas e formulários.
- **pages** organiza as telas. Componentes exclusivos de uma página podem ficar em sua pasta components.
- **widgets** reúne blocos de interface usados pelas páginas, como lista de registros e lembretes.
- **features** implementa ações do usuário. O formulário compartilhado combina os modelos de sete tipos de registro.
- **entities** organiza dados de negócio. Os mapeadores vivem em model e os clientes de endpoints ficam em repository.
- **shared** oferece controles, estilos comuns e infraestrutura. Mantenha os estilos específicos perto da View ou do componente. Regras que envolvem várias telas continuam em [Aplicacao.module.css](src/shared/styles/Aplicacao.module.css).

Use caminhos relativos dentro do próprio módulo e o atalho `@/` para acessar outros módulos a partir de src. Importe pela interface pública index.js das camadas pages, widgets, features e entities. O comando `npm run test:architecture` verifica as dependências e a nomenclatura das páginas.

## Acompanhe um cadastro de projeto

1. [main.jsx](src/app/main.jsx) inicializa o React. [App.jsx](src/app/App.jsx) controla a sessão e delega o roteamento a [Rotas](src/app/router/Rotas.jsx), que utiliza os [caminhos](src/shared/config/caminhos.js).
2. A [área autenticada](src/app/view/AreaAutenticada.jsx) exibe a lista ou a ficha conforme a rota. Seu [ViewModel](src/app/viewmodel/useAreaAutenticadaViewModel.js) conecta as operações dos módulos ao [ViewModel do editor](src/features/editar-registro/viewmodel/useEditorRegistroViewModel.js), que controla abertura, etapas, validação e envio.
3. [EditorRegistroView](src/features/editar-registro/view/EditorRegistroView.jsx) usa os [campos](src/features/editar-registro/model/camposCadastro.js) e as [regras do formulário](src/features/editar-registro/model/configuracaoFormulario.js). Clientes, projetos e outros registros compartilham esse editor.
4. [useCadastroProjetoViewModel](src/features/criar-projeto/viewmodel/useCadastroProjetoViewModel.js) controla a imagem opcional e recebe a ação de salvar de [useDadosProjetosViewModel](src/entities/projeto/viewmodel/useDadosProjetosViewModel.js). O [repositório](src/entities/projeto/repository/RepositorioProjeto.js) grava o projeto e, quando necessário, envia a referência.
5. O sistema abre a ficha do projeto salvo. Se apenas o envio da imagem falhar, a ficha permite repetir o envio.

Para **escolher um projeto existente**, veja [SeletorProjeto](src/entities/projeto/view/SeletorProjeto.jsx). Esse campo recebe as opções e informa a seleção ao formulário.

## Inventário

### Raiz — Configuração e execução

- [`README.md`](README.md) — Instruções para executar e testar o frontend.
- [`AGENTS.md`](AGENTS.md) — Orientações para agentes que trabalham neste código.
- [`.gitattributes`](.gitattributes) — Regras do Git para tratamento de arquivos.
- [`.gitignore`](.gitignore) — Caminhos que o Git deve ignorar.
- [`.mise.toml`](.mise.toml) — Versão das ferramentas de desenvolvimento.
- [`index.html`](index.html) — Documento inicial que carrega o JavaScript.
- [`jsconfig.json`](jsconfig.json) — Configuração do editor para JavaScript e resolução de caminhos.
- [`package.json`](package.json) — Dependências e comandos npm disponíveis.
- [`package-lock.json`](package-lock.json) — Versões exatas resolvidas pelo npm para instalações reproduzíveis.
- [`vite.config.js`](vite.config.js) — Configura o Vite, os plugins, os atalhos de importação e o encaminhamento de chamadas à API.
- [`playwright.config.js`](playwright.config.js) — Configura os testes de navegador com API simulada.
- [`playwright.integration.config.js`](playwright.integration.config.js) — Configura o navegador e os servidores para testar frontend e backend juntos.
- [`playwright.quality.config.js`](playwright.quality.config.js) — Configura os testes de qualidade da interface.

### public — Arquivos servidos diretamente

- [`favicon.svg`](public/favicon.svg) — Ícone da aba do navegador.
- [`logo.png`](public/logo.png) — Imagem da marca.
- [`robots.txt`](public/robots.txt) — Instruções para robôs de indexação.

### scripts — Apoio aos testes

- [`register-ui-tests.js`](scripts/register-ui-tests.js) — Permite ao Node carregar JSX e estilos nos testes de renderização.


- [registrar-alias.js](scripts/registrar-alias.js) — Resolve o atalho de importação nos testes do Node.

### src/app

- [`router/PaginaAtual.jsx`](src/app/router/PaginaAtual.jsx) — Seleciona a página da área autenticada e conecta os dados e ações de cada tela.

- [`App.jsx`](src/app/App.jsx) — Controla a sessão e alterna entre acesso, indisponibilidade e rotas.
- [`controles.test.js`](src/app/controles.test.js) — Testa a marcação HTML renderizada pelos controles.
- [`main.jsx`](src/app/main.jsx) — Inicializa React, roteamento e estilos globais.
- [`model/apresentacaoRegistros.js`](src/app/model/apresentacaoRegistros.js) — Prepara rótulos de status, endereços e valores exibidos nos detalhes.
- [`model/operacoesCadastro.js`](src/app/model/operacoesCadastro.js) — Associa cada tipo de cadastro à gravação, ao aviso e à navegação correspondentes.
- [`model/registros.test.js`](src/app/model/registros.test.js) — Verifica vínculos, ordenação, detalhes e falha de gravação.
- [`model/registrosRelacionados.js`](src/app/model/registrosRelacionados.js) — Filtra sessões e movimentações conforme a ficha aberta.
- [`router/Rotas.jsx`](src/app/router/Rotas.jsx) — Associa os endereços às telas após o login.
- [`styles/global.css`](src/app/styles/global.css) — Define estilos globais, variáveis visuais, fontes e importação do Tailwind.
- [`view/AreaAutenticada.jsx`](src/app/view/AreaAutenticada.jsx) — Compõe o cabeçalho, a página ativa, as listas e o editor compartilhado.
- [`view/Cabecalho.jsx`](src/app/view/Cabecalho.jsx) — Apresenta o título e ações da página atual.
- [`view/DetalhesRegistro.jsx`](src/app/view/DetalhesRegistro.jsx) — Exibe o modal de detalhes e as ações disponíveis para cada registro.
- [`view/LinhasRegistros.jsx`](src/app/view/LinhasRegistros.jsx) — Renderiza as linhas de registros e as mensagens de lista vazia.
- [`viewmodel/useAreaAutenticadaViewModel.js`](src/app/viewmodel/useAreaAutenticadaViewModel.js) — Coordena seleção, navegação, formulários, mensagens e operações dos módulos.

### src/entities/acompanhamento

- [`index.js`](src/entities/acompanhamento/index.js) — Exporta a interface pública deste módulo.
- [`model/mapeadorAcompanhamento.js`](src/entities/acompanhamento/model/mapeadorAcompanhamento.js) — Converte dados de Acompanhamento entre a API e a aplicação.
- [`repository/RepositorioAcompanhamento.js`](src/entities/acompanhamento/repository/RepositorioAcompanhamento.js) — Lista, salva e exclui acompanhamentos.
- [`viewmodel/useAcompanhamentosViewModel.js`](src/entities/acompanhamento/viewmodel/useAcompanhamentosViewModel.js) — Mantém os dados e as ações de acompanhamento disponíveis à interface.

### src/entities/anamnese

- [`index.js`](src/entities/anamnese/index.js) — Exporta a interface pública deste módulo.
- [`repository/RepositorioAnamnese.js`](src/entities/anamnese/repository/RepositorioAnamnese.js) — Acessa a API de anamneses.
- [`repository/RepositorioAnamnese.test.js`](src/entities/anamnese/repository/RepositorioAnamnese.test.js) — Testa a comunicação com essa API.

### src/entities/cliente

- [`README.md`](src/entities/cliente/README.md) — Documenta o módulo de clientes.
- [`index.js`](src/entities/cliente/index.js) — Exporta a interface pública deste módulo.
- [`model/mapeadorCliente.js`](src/entities/cliente/model/mapeadorCliente.js) — Converte dados de Cliente entre a API e a aplicação.
- [`repository/RepositorioCliente.js`](src/entities/cliente/repository/RepositorioCliente.js) — Lista, consulta, salva e exclui clientes.
- [`repository/RepositorioCliente.test.js`](src/entities/cliente/repository/RepositorioCliente.test.js) — Verifica requisições e conversões de clientes.
- [`viewmodel/useDadosClientesViewModel.js`](src/entities/cliente/viewmodel/useDadosClientesViewModel.js) — Gerencia lista, paginação, detalhe, salvamento, exclusão e erros.

### src/entities/contrato

- [`index.js`](src/entities/contrato/index.js) — Exporta a interface pública deste módulo.
- [`model/mapeadorContrato.js`](src/entities/contrato/model/mapeadorContrato.js) — Converte dados de Contrato entre a API e a aplicação.
- [`repository/RepositorioContrato.js`](src/entities/contrato/repository/RepositorioContrato.js) — Consulta o contrato de um projeto, cria ou atualiza o contrato.
- [`viewmodel/useContratosViewModel.js`](src/entities/contrato/viewmodel/useContratosViewModel.js) — Coordena o contrato do projeto e cliente em edição.

### src/entities/financeiro

- [`index.js`](src/entities/financeiro/index.js) — Exporta a interface pública deste módulo.
- [`model/mapeadorFinanceiro.js`](src/entities/financeiro/model/mapeadorFinanceiro.js) — Converte dados de Financeiro entre a API e a aplicação.
- [`repository/RepositorioFinanceiro.js`](src/entities/financeiro/repository/RepositorioFinanceiro.js) — Acessa dados financeiros no servidor.
- [`viewmodel/useDadosFinanceiroViewModel.js`](src/entities/financeiro/viewmodel/useDadosFinanceiroViewModel.js) — Gerencia o carregamento e a alteração dos dados financeiros.

### src/entities/orcamento

- [`index.js`](src/entities/orcamento/index.js) — Exporta a interface pública deste módulo.
- [`model/mapeadorOrcamento.js`](src/entities/orcamento/model/mapeadorOrcamento.js) — Converte dados de Orcamento entre a API e a aplicação.
- [`repository/RepositorioOrcamento.js`](src/entities/orcamento/repository/RepositorioOrcamento.js) — Acessa os orçamentos na API.
- [`repository/RepositorioOrcamento.test.js`](src/entities/orcamento/repository/RepositorioOrcamento.test.js) — Testa as requisições de orçamento.
- [`viewmodel/useOrcamentosViewModel.js`](src/entities/orcamento/viewmodel/useOrcamentosViewModel.js) — Controla dados e operações de orçamento usados pelo área autenticada.

### src/entities/projeto

- [`view/SeletorProjeto.module.css`](src/entities/projeto/view/SeletorProjeto.module.css) — Estilos locais de SeletorProjeto.

- [`view/CampoImagemProjeto.module.css`](src/entities/projeto/view/CampoImagemProjeto.module.css) — Estilos locais de CampoImagemProjeto.

- [`README.md`](src/entities/projeto/README.md) — Documenta o módulo de projetos.
- [`index.js`](src/entities/projeto/index.js) — Exporta a interface pública deste módulo.
- [`model/mapeadorProjeto.js`](src/entities/projeto/model/mapeadorProjeto.js) — Converte dados de Projeto entre a API e a aplicação.
- [`repository/RepositorioImagem.js`](src/entities/projeto/repository/RepositorioImagem.js) — Valida formato e tamanho de imagens e acessa a API de imagens.
- [`repository/RepositorioImagem.test.js`](src/entities/projeto/repository/RepositorioImagem.test.js) — Testa as operações com imagens.
- [`repository/RepositorioProjeto.js`](src/entities/projeto/repository/RepositorioProjeto.js) — Comunica-se com a API de projetos.
- [`repository/RepositorioProjeto.test.js`](src/entities/projeto/repository/RepositorioProjeto.test.js) — Testa o acesso aos dados de projetos.
- [`view/CampoImagemProjeto.jsx`](src/entities/projeto/view/CampoImagemProjeto.jsx) — Campo para escolher uma imagem.
- [`view/SeletorProjeto.jsx`](src/entities/projeto/view/SeletorProjeto.jsx) — Seletor de projeto usado no editor.
- [`viewmodel/useDadosProjetosViewModel.js`](src/entities/projeto/viewmodel/useDadosProjetosViewModel.js) — Controla o carregamento e as alterações de projetos.

### src/entities/sessao

- [`index.js`](src/entities/sessao/index.js) — Exporta a interface pública deste módulo.
- [`model/mapeadorAgenda.js`](src/entities/sessao/model/mapeadorAgenda.js) — Converte dados de Agenda entre a API e a aplicação.
- [`repository/RepositorioAgenda.js`](src/entities/sessao/repository/RepositorioAgenda.js) — Acessa os registros de agenda na API.
- [`repository/RepositorioAgenda.test.js`](src/entities/sessao/repository/RepositorioAgenda.test.js) — Testa as operações da agenda.
- [`view/EtiquetasAgendamento.jsx`](src/entities/sessao/view/EtiquetasAgendamento.jsx) — Etiquetas visuais de agendamentos.
- [`view/EtiquetasAgendamento.module.css`](src/entities/sessao/view/EtiquetasAgendamento.module.css) — Aparência das etiquetas.
- [`viewmodel/useDadosAgendaViewModel.js`](src/entities/sessao/viewmodel/useDadosAgendaViewModel.js) — Coordena dados e ações dos agendamentos.

### src/entities/usuario

- [`index.js`](src/entities/usuario/index.js) — Exporta a interface pública deste módulo.
- [`repository/RepositorioUsuario.js`](src/entities/usuario/repository/RepositorioUsuario.js) — Envia dados de autenticação à API.
- [`repository/RepositorioUsuario.test.js`](src/entities/usuario/repository/RepositorioUsuario.test.js) — Testa a comunicação de autenticação.

### src/features/adicionar-referencia

- [`view/ReferenciasProjetoView.module.css`](src/features/adicionar-referencia/view/ReferenciasProjetoView.module.css) — Estilos locais de ReferenciasProjetoView.

- [`index.js`](src/features/adicionar-referencia/index.js) — Exporta a interface pública deste módulo.
- [`view/ReferenciasProjetoView.jsx`](src/features/adicionar-referencia/view/ReferenciasProjetoView.jsx) — Exibe as referências visuais do projeto.
- [`viewmodel/useImagemProjetoViewModel.js`](src/features/adicionar-referencia/viewmodel/useImagemProjetoViewModel.js) — Controla o estado e as ações relacionadas à imagem.

### src/features/autenticar-usuario

- [`index.js`](src/features/autenticar-usuario/index.js) — Exporta a interface pública deste módulo.
- [`model/autenticarUsuario.js`](src/features/autenticar-usuario/model/autenticarUsuario.js) — Prepara as credenciais e solicita o acesso ao repositório.

### src/features/criar-projeto

- [`index.js`](src/features/criar-projeto/index.js) — Exporta a interface pública deste módulo.
- [`viewmodel/useCadastroProjetoViewModel.js`](src/features/criar-projeto/viewmodel/useCadastroProjetoViewModel.js) — Controla a imagem opcional e o resultado da gravação do projeto.

### src/features/editar-registro

- [`view/EditorRegistroView.module.css`](src/features/editar-registro/view/EditorRegistroView.module.css) — Estilos locais de EditorRegistroView.

- [`index.js`](src/features/editar-registro/index.js) — Exporta a interface pública deste módulo.
- [`model/camposCadastro.js`](src/features/editar-registro/model/camposCadastro.js) — Reúne os sete formulários e expõe seus campos.
- [`model/configuracaoFormulario.js`](src/features/editar-registro/model/configuracaoFormulario.js) — Seleciona etapas e aciona as validações do formulário escolhido.
- [`model/configuracaoFormulario.test.js`](src/features/editar-registro/model/configuracaoFormulario.test.js) — Testa a configuração e validação dos formulários.
- [`model/formularios/acompanhamentoModel.js`](src/features/editar-registro/model/formularios/acompanhamentoModel.js) — Campos, etapas e validações de acompanhamento.
- [`model/formularios/agendaModel.js`](src/features/editar-registro/model/formularios/agendaModel.js) — Campos, etapas e validações de agenda.
- [`model/formularios/clienteModel.js`](src/features/editar-registro/model/formularios/clienteModel.js) — Campos, etapas e validações de cliente.
- [`model/formularios/contratoModel.js`](src/features/editar-registro/model/formularios/contratoModel.js) — Campos, etapas e validações de contrato.
- [`model/formularios/financeiroModel.js`](src/features/editar-registro/model/formularios/financeiroModel.js) — Campos, etapas e validações de financeiro.
- [`model/formularios/orcamentoModel.js`](src/features/editar-registro/model/formularios/orcamentoModel.js) — Campos, etapas e validações de orcamento.
- [`model/formularios/projetoModel.js`](src/features/editar-registro/model/formularios/projetoModel.js) — Campos, etapas e validações de projeto.
- [`model/validadores.js`](src/features/editar-registro/model/validadores.js) — Valida valores obrigatórios, números e inteiros.
- [`model/valoresIniciais.js`](src/features/editar-registro/model/valoresIniciais.js) — Preenche os valores de novos cadastros e respeita os dados fornecidos pela tela de origem.
- [`view/EditorRegistroView.jsx`](src/features/editar-registro/view/EditorRegistroView.jsx) — Renderiza o diálogo de cadastro e edição conforme os campos e a etapa recebidos.
- [`viewmodel/useEditorRegistroViewModel.js`](src/features/editar-registro/viewmodel/useEditorRegistroViewModel.js) — Controla alterações, etapas, validação, erros, envio e fechamento do formulário.

### src/features/iniciar-conversa

- [`index.js`](src/features/iniciar-conversa/index.js) — Exporta a interface pública deste módulo.
- [`model/obterConversa.js`](src/features/iniciar-conversa/model/obterConversa.js) — Busca e valida o link de conversa do cliente.
- [`model/obterConversa.test.js`](src/features/iniciar-conversa/model/obterConversa.test.js) — Verifica o tratamento dos links recebidos.
- [`view/BotaoConversa.jsx`](src/features/iniciar-conversa/view/BotaoConversa.jsx) — Botão de acesso à conversa.
- [`viewmodel/useConversaViewModel.js`](src/features/iniciar-conversa/viewmodel/useConversaViewModel.js) — Coordena a obtenção e abertura da conversa.

### src/features/preencher-anamnese

- [`index.js`](src/features/preencher-anamnese/index.js) — Exporta a interface pública deste módulo.
- [`model/preencherDadosIniciais.js`](src/features/preencher-anamnese/model/preencherDadosIniciais.js) — Preenche dados iniciais com informações de cliente, sessão e profissional.
- [`view/Anamneses.module.css`](src/features/preencher-anamnese/view/Anamneses.module.css) — Estilos da seção de anamneses.
- [`view/AnamnesesProjetoView.jsx`](src/features/preencher-anamnese/view/AnamnesesProjetoView.jsx) — Mostra fichas e ações de anamnese dentro do projeto.
- [`viewmodel/useAnamnesesProjetoViewModel.js`](src/features/preencher-anamnese/viewmodel/useAnamnesesProjetoViewModel.js) — Coordena as fichas do projeto selecionado.

### src/pages/acesso

- [`index.js`](src/pages/acesso/index.js) — Interface pública do módulo.
- [`model/acessoModel.js`](src/pages/acesso/model/acessoModel.js) — Verifica os campos de acesso e cadastro.
- [`model/acessoModel.test.js`](src/pages/acesso/model/acessoModel.test.js) — Testa as regras de acessoModel.
- [`view/AcessoView.jsx`](src/pages/acesso/view/AcessoView.jsx) — Tela de entrada no sistema.
- [`view/AcessoView.module.css`](src/pages/acesso/view/AcessoView.module.css) — Estilos de AcessoView.
- [`viewmodel/useAcessoViewModel.js`](src/pages/acesso/viewmodel/useAcessoViewModel.js) — Controla o envio do login e a resposta de sucesso ou erro.

### src/pages/agenda

- [`index.js`](src/pages/agenda/index.js) — Exporta a interface pública deste módulo.
- [`model/agendaModel.js`](src/pages/agenda/model/agendaModel.js) — Calcula datas e filtra as atividades.
- [`model/agendaModel.test.js`](src/pages/agenda/model/agendaModel.test.js) — Testa as regras de agendaModel.
- [`view/AgendaView.jsx`](src/pages/agenda/view/AgendaView.jsx) — Combina calendário, controles e registros da agenda.
- [`view/AgendaView.module.css`](src/pages/agenda/view/AgendaView.module.css) — Estilos de AgendaView.
- [`viewmodel/useAgendaViewModel.js`](src/pages/agenda/viewmodel/useAgendaViewModel.js) — Prepara os dados e o estado da tela Agenda.

### src/pages/clientes

- [`index.js`](src/pages/clientes/index.js) — Interface pública do módulo.
- [`model/clientesModel.js`](src/pages/clientes/model/clientesModel.js) — Pesquisa por nome, contato e status.
- [`model/clientesModel.test.js`](src/pages/clientes/model/clientesModel.test.js) — Testa as regras de clientesModel.
- [`view/ClientesView.jsx`](src/pages/clientes/view/ClientesView.jsx) — Apresenta a listagem de Clientes.
- [`view/ClientesView.module.css`](src/pages/clientes/view/ClientesView.module.css) — Estilos de ClientesView.
- [`viewmodel/useClientesViewModel.js`](src/pages/clientes/viewmodel/useClientesViewModel.js) — Prepara os dados e o estado da tela Clientes.

### src/pages/detalhes-cliente

- [`index.js`](src/pages/detalhes-cliente/index.js) — Exporta a interface pública deste módulo.
- [`model/detalhesClienteModel.js`](src/pages/detalhes-cliente/model/detalhesClienteModel.js) — Configura painéis e campos da ficha do cliente.
- [`view/DetalhesClienteView.jsx`](src/pages/detalhes-cliente/view/DetalhesClienteView.jsx) — Mostra a ficha do cliente e seus dados relacionados.
- [`view/DetalhesClienteView.module.css`](src/pages/detalhes-cliente/view/DetalhesClienteView.module.css) — Estilos de DetalhesClienteView.
- [`viewmodel/useDetalhesClienteViewModel.js`](src/pages/detalhes-cliente/viewmodel/useDetalhesClienteViewModel.js) — Prepara os dados e o estado da tela DetalhesCliente.

### src/pages/detalhes-projeto

- [`model/detalhesProjetoModel.test.js`](src/pages/detalhes-projeto/model/detalhesProjetoModel.test.js) — Verifica os vínculos e a estimativa do orçamento.

- [`index.js`](src/pages/detalhes-projeto/index.js) — Exporta a interface pública deste módulo.
- [`model/detalhesProjetoModel.js`](src/pages/detalhes-projeto/model/detalhesProjetoModel.js) — Configura abas e painéis do projeto.
- [`view/DetalhesProjetoView.jsx`](src/pages/detalhes-projeto/view/DetalhesProjetoView.jsx) — Compõe a ficha do projeto e suas seções relacionadas.
- [`view/DetalhesProjetoView.module.css`](src/pages/detalhes-projeto/view/DetalhesProjetoView.module.css) — Estilos de DetalhesProjetoView.
- [`viewmodel/useDetalhesProjetoViewModel.js`](src/pages/detalhes-projeto/viewmodel/useDetalhesProjetoViewModel.js) — Prepara os dados e o estado da tela DetalhesProjeto.

### src/pages/financeiro

- [`README.md`](src/pages/financeiro/README.md) — Documenta o módulo financeiro.
- [`components/AcoesFinanceiras.jsx`](src/pages/financeiro/components/AcoesFinanceiras.jsx) — Apresenta ações disponíveis na tela financeira.
- [`components/SeletorMes.jsx`](src/pages/financeiro/components/SeletorMes.jsx) — Controle para escolher o mês.
- [`index.js`](src/pages/financeiro/index.js) — Exporta a interface pública deste módulo.
- [`model/financeiroModel.js`](src/pages/financeiro/model/financeiroModel.js) — Transforma registros em dados para o painel financeiro.
- [`model/financeiroModel.test.js`](src/pages/financeiro/model/financeiroModel.test.js) — Verifica os cálculos do painel.
- [`view/FinanceiroView.jsx`](src/pages/financeiro/view/FinanceiroView.jsx) — Monta a tela financeira.
- [`view/FinanceiroView.module.css`](src/pages/financeiro/view/FinanceiroView.module.css) — Estilos do módulo financeiro.
- [`viewmodel/useFinanceiroViewModel.js`](src/pages/financeiro/viewmodel/useFinanceiroViewModel.js) — Prepara o estado e os dados que a tela do painel consome.
- [`viewmodel/usePainelFlutuanteFinanceiro.js`](src/pages/financeiro/viewmodel/usePainelFlutuanteFinanceiro.js) — Controla painéis flutuantes do financeiro.

### src/pages/inicio

- [`README.md`](src/pages/inicio/README.md) — Documenta as funcionalidades gerais do estúdio.
- [`index.js`](src/pages/inicio/index.js) — Exporta a interface pública deste módulo.
- [`model/inicioModel.js`](src/pages/inicio/model/inicioModel.js) — Prepara os dados do painel inicial.
- [`model/inicioModel.test.js`](src/pages/inicio/model/inicioModel.test.js) — Verifica a montagem do painel inicial.
- [`view/InicioView.jsx`](src/pages/inicio/view/InicioView.jsx) — Mostra a página inicial do estúdio.
- [`view/InicioView.module.css`](src/pages/inicio/view/InicioView.module.css) — Estilos de InicioView.
- [`viewmodel/useInicioViewModel.js`](src/pages/inicio/viewmodel/useInicioViewModel.js) — Prepara os dados e o estado da tela Inicio.

### src/pages/projetos

- [`index.js`](src/pages/projetos/index.js) — Interface pública do módulo.
- [`model/projetosModel.js`](src/pages/projetos/model/projetosModel.js) — Filtra pelo nome do projeto e pela situação.
- [`model/projetosModel.test.js`](src/pages/projetos/model/projetosModel.test.js) — Testa as regras de projetosModel.
- [`view/ProjetosView.jsx`](src/pages/projetos/view/ProjetosView.jsx) — Apresenta a listagem de Projetos.
- [`view/ProjetosView.module.css`](src/pages/projetos/view/ProjetosView.module.css) — Estilos de ProjetosView.
- [`viewmodel/useProjetosViewModel.js`](src/pages/projetos/viewmodel/useProjetosViewModel.js) — Prepara os dados e o estado da tela Projetos.

### src/shared/api

- [`clienteHttp.js`](src/shared/api/clienteHttp.js) — Centraliza endereço da API, chamadas Axios, token e tratamento de erros HTTP.

### src/shared/config

- [`caminhos.js`](src/shared/config/caminhos.js) — Associa Início, Agenda, Clientes, Projetos e Financeiro aos endereços principais.

### src/shared/hooks

- [`usePosicaoFlutuante.js`](src/shared/hooks/usePosicaoFlutuante.js) — Controla o posicionamento de um painel flutuante junto ao elemento que o abriu.
- [`useVisibilidadeRolagem.js`](src/shared/hooks/useVisibilidadeRolagem.js) — Adiciona temporariamente a classe is-scrolling durante a rolagem.

### src/shared/lib

- [`formatacao.js`](src/shared/lib/formatacao.js) — Formata datas e moeda e converte valores numéricos.

### src/shared/styles

- [`Aplicacao.module.css`](src/shared/styles/Aplicacao.module.css) — Reúne estilos locais usados em várias telas da aplicação.
- [`classes.js`](src/shared/styles/classes.js) — Resolve nomes de classes e seletores do CSS Module, preservando utilitários globais.
- [`status.js`](src/shared/styles/status.js) — Associa estados dos registros a estilos.
- [`status.test.js`](src/shared/styles/status.test.js) — Confere o mapeamento de estados.

### src/shared/testing

- [`simularAxios.js`](src/shared/testing/simularAxios.js) — Simula o cliente HTTP nos testes.

### src/shared/ui

- [`campo-data-hora/CampoDataHora.module.css`](src/shared/ui/campo-data-hora/CampoDataHora.module.css) — Estilos locais de CampoDataHora.

- [`calendario/Calendario.module.css`](src/shared/ui/calendario/Calendario.module.css) — Estilos locais de Calendario.

- [`README.md`](src/shared/ui/README.md) — Documentação dos controles locais.
- [`botao-icone/BotaoIcone.jsx`](src/shared/ui/botao-icone/BotaoIcone.jsx) — Componente reutilizável BotaoIcone.
- [`botao-icone/BotaoIcone.module.css`](src/shared/ui/botao-icone/BotaoIcone.module.css) — Estilos de BotaoIcone.
- [`botao-icone/index.js`](src/shared/ui/botao-icone/index.js) — Interface pública do módulo.
- [`botao/Botao.jsx`](src/shared/ui/botao/Botao.jsx) — Componente reutilizável Botao.
- [`botao/Botao.module.css`](src/shared/ui/botao/Botao.module.css) — Estilos de Botao.
- [`botao/index.js`](src/shared/ui/botao/index.js) — Interface pública do módulo.
- [`calendario/Calendario.jsx`](src/shared/ui/calendario/Calendario.jsx) — Desenha o calendário usado na agenda.
- [`campo-data-hora/CampoDataHora.jsx`](src/shared/ui/campo-data-hora/CampoDataHora.jsx) — Campo para escolher data e hora no editor.
- [`campo-texto-longo/CampoTextoLongo.jsx`](src/shared/ui/campo-texto-longo/CampoTextoLongo.jsx) — Componente reutilizável CampoTextoLongo.
- [`campo-texto-longo/CampoTextoLongo.module.css`](src/shared/ui/campo-texto-longo/CampoTextoLongo.module.css) — Estilos de CampoTextoLongo.
- [`campo-texto-longo/index.js`](src/shared/ui/campo-texto-longo/index.js) — Interface pública do módulo.
- [`campo-texto/CampoTexto.jsx`](src/shared/ui/campo-texto/CampoTexto.jsx) — Componente reutilizável CampoTexto.
- [`campo-texto/CampoTexto.module.css`](src/shared/ui/campo-texto/CampoTexto.module.css) — Estilos de CampoTexto.
- [`campo-texto/Pesquisa.module.css`](src/shared/ui/campo-texto/Pesquisa.module.css) — Estilos de Pesquisa.
- [`campo-texto/index.js`](src/shared/ui/campo-texto/index.js) — Interface pública do módulo.
- [`controles/Controles.module.css`](src/shared/ui/controles/Controles.module.css) — Estilos dos controles básicos.
- [`controles/Filtros.module.css`](src/shared/ui/controles/Filtros.module.css) — Estilos de Filtros.
- [`controles/classes.js`](src/shared/ui/controles/classes.js) — Combina as classes CSS dos controles.
- [`controles/index.jsx`](src/shared/ui/controles/index.jsx) — Exporta os controles de interface para o restante da aplicação.
- [`indicador-etapas/IndicadorEtapas.jsx`](src/shared/ui/indicador-etapas/IndicadorEtapas.jsx) — Indica a etapa atual de um formulário com várias etapas.
- [`indicador-etapas/IndicadorEtapas.module.css`](src/shared/ui/indicador-etapas/IndicadorEtapas.module.css) — Estilos do indicador de etapas.
- [`menu-acoes/MenuAcoes.jsx`](src/shared/ui/menu-acoes/MenuAcoes.jsx) — Menu para escolher uma ação de inclusão.
- [`menu-acoes/MenuAcoes.module.css`](src/shared/ui/menu-acoes/MenuAcoes.module.css) — Aparência do menu de inclusão.
- [`modal/Modal.jsx`](src/shared/ui/modal/Modal.jsx) — Componente reutilizável Modal.
- [`modal/Modal.module.css`](src/shared/ui/modal/Modal.module.css) — Estilos de Modal.
- [`modal/index.js`](src/shared/ui/modal/index.js) — Interface pública do módulo.
- [`navegacao-lateral/NavegacaoLateral.jsx`](src/shared/ui/navegacao-lateral/NavegacaoLateral.jsx) — Componente reutilizável NavegacaoLateral.
- [`navegacao-lateral/NavegacaoLateral.module.css`](src/shared/ui/navegacao-lateral/NavegacaoLateral.module.css) — Estilos de NavegacaoLateral.
- [`navegacao-lateral/index.js`](src/shared/ui/navegacao-lateral/index.js) — Interface pública do módulo.
- [`painel/Painel.jsx`](src/shared/ui/painel/Painel.jsx) — Contêiner para agrupar conteúdo de uma seção.
- [`seletor/Seletor.jsx`](src/shared/ui/seletor/Seletor.jsx) — Componente reutilizável Seletor.
- [`seletor/Seletor.module.css`](src/shared/ui/seletor/Seletor.module.css) — Estilos de Seletor.
- [`seletor/index.js`](src/shared/ui/seletor/index.js) — Interface pública do módulo.

### src/widgets/estrutura-principal

- [`view/EstruturaPrincipal.module.css`](src/widgets/estrutura-principal/view/EstruturaPrincipal.module.css) — Estilos locais de EstruturaPrincipal.

- [`index.js`](src/widgets/estrutura-principal/index.js) — Exporta a interface pública deste módulo.
- [`view/EstruturaPrincipal.jsx`](src/widgets/estrutura-principal/view/EstruturaPrincipal.jsx) — Organiza a navegação e a área de conteúdo da aplicação autenticada.

### src/widgets/lembretes-sessoes

- [`view/LembretesSessoesView.module.css`](src/widgets/lembretes-sessoes/view/LembretesSessoesView.module.css) — Estilos locais de LembretesSessoesView.

- [`index.js`](src/widgets/lembretes-sessoes/index.js) — Exporta a interface pública deste módulo.
- [`model/buscarLembretes.js`](src/widgets/lembretes-sessoes/model/buscarLembretes.js) — Consulta o painel da API para obter os lembretes.
- [`model/ordenarLembretes.js`](src/widgets/lembretes-sessoes/model/ordenarLembretes.js) — Ordena lembretes de sessões.
- [`model/ordenarLembretes.test.js`](src/widgets/lembretes-sessoes/model/ordenarLembretes.test.js) — Testa a ordenação dos lembretes.
- [`view/LembretesSessoesView.jsx`](src/widgets/lembretes-sessoes/view/LembretesSessoesView.jsx) — Apresenta lembretes, erros e a opção de tentar novamente.
- [`viewmodel/useLembretesViewModel.js`](src/widgets/lembretes-sessoes/viewmodel/useLembretesViewModel.js) — Controla carregamento, nova tentativa e cancelamento ao sair da tela.

### src/widgets/lista-registros

- [`index.js`](src/widgets/lista-registros/index.js) — Exporta a interface pública deste módulo.
- [`view/ListaRegistros.jsx`](src/widgets/lista-registros/view/ListaRegistros.jsx) — Apresenta a listagem de registros e os controles de página.
- [`view/ListaRegistros.module.css`](src/widgets/lista-registros/view/ListaRegistros.module.css) — Estilos de ListaRegistros.

### tests — verificação automática

- [arquitetura.test.js](tests/arquitetura.test.js) verifica camadas e interfaces públicas com `npm run test:architecture`.
- [e2e/fixture.js](tests/e2e/fixture.js) prepara a API simulada para [app.spec.js](tests/e2e/app.spec.js) e [cadastro-projeto.spec.js](tests/e2e/cadastro-projeto.spec.js).
- [integration/studio.spec.js](tests/integration/studio.spec.js) exercita fluxos com o servidor real.
- [quality/screens.js](tests/quality/screens.js) reúne cenários para os testes de [acessibilidade](tests/quality/accessibility.spec.js), [usabilidade](tests/quality/ux.spec.js) e [comparação visual](tests/quality/visual.spec.js).

### tests/quality/visual.spec.js-snapshots — imagens de referência por largura em pixels

| Tela | 320 | 390 | 768 | 1440 |
|---|---|---|---|---|
| login | [320](tests/quality/visual.spec.js-snapshots/320-login-win32.png) | [390](tests/quality/visual.spec.js-snapshots/390-login-win32.png) | [768](tests/quality/visual.spec.js-snapshots/768-login-win32.png) | [1440](tests/quality/visual.spec.js-snapshots/1440-login-win32.png) |
| inicio | [320](tests/quality/visual.spec.js-snapshots/320-inicio-win32.png) | [390](tests/quality/visual.spec.js-snapshots/390-inicio-win32.png) | [768](tests/quality/visual.spec.js-snapshots/768-inicio-win32.png) | [1440](tests/quality/visual.spec.js-snapshots/1440-inicio-win32.png) |
| agenda | [320](tests/quality/visual.spec.js-snapshots/320-agenda-win32.png) | [390](tests/quality/visual.spec.js-snapshots/390-agenda-win32.png) | [768](tests/quality/visual.spec.js-snapshots/768-agenda-win32.png) | [1440](tests/quality/visual.spec.js-snapshots/1440-agenda-win32.png) |
| clientes | [320](tests/quality/visual.spec.js-snapshots/320-clientes-win32.png) | [390](tests/quality/visual.spec.js-snapshots/390-clientes-win32.png) | [768](tests/quality/visual.spec.js-snapshots/768-clientes-win32.png) | [1440](tests/quality/visual.spec.js-snapshots/1440-clientes-win32.png) |
| projetos | [320](tests/quality/visual.spec.js-snapshots/320-projetos-win32.png) | [390](tests/quality/visual.spec.js-snapshots/390-projetos-win32.png) | [768](tests/quality/visual.spec.js-snapshots/768-projetos-win32.png) | [1440](tests/quality/visual.spec.js-snapshots/1440-projetos-win32.png) |
| projeto | [320](tests/quality/visual.spec.js-snapshots/320-projeto-win32.png) | [390](tests/quality/visual.spec.js-snapshots/390-projeto-win32.png) | [768](tests/quality/visual.spec.js-snapshots/768-projeto-win32.png) | [1440](tests/quality/visual.spec.js-snapshots/1440-projeto-win32.png) |
| cadastro | [320](tests/quality/visual.spec.js-snapshots/320-cadastro-win32.png) | [390](tests/quality/visual.spec.js-snapshots/390-cadastro-win32.png) | [768](tests/quality/visual.spec.js-snapshots/768-cadastro-win32.png) | [1440](tests/quality/visual.spec.js-snapshots/1440-cadastro-win32.png) |
| financeiro | [320](tests/quality/visual.spec.js-snapshots/320-financeiro-win32.png) | [390](tests/quality/visual.spec.js-snapshots/390-financeiro-win32.png) | [768](tests/quality/visual.spec.js-snapshots/768-financeiro-win32.png) | [1440](tests/quality/visual.spec.js-snapshots/1440-financeiro-win32.png) |

### Diretórios locais

- `node_modules/` contém as dependências e `dist/` contém o build de produção.
- `playwright-report/` e `test-results/` guardam relatórios e artefatos dos testes.
- `.tmp-uat.config.js` configura os testes locais de aceitação em `.tmp-uat/`. Os scripts description.spec.js, limites.spec.js e observacoes.spec.js geram capturas e usam a pasta results para os resultados.
