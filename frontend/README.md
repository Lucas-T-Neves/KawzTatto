# Kawz Tattoo — frontend

Interface do estúdio em React, JavaScript, Vite e CSS Modules. A aplicação usa a API Spring Boot para autenticação e dados.

## Desenvolvimento

Use Node.js 22 atualizado, conforme [`.mise.toml`](.mise.toml). Execute os comandos abaixo na pasta `frontend/`.

```bash
npm ci
npm run dev
```

Abra [http://localhost:8443](http://localhost:8443/), a porta padrão do Vite. Com o backend em execução, o Vite encaminha `/api/v1` para `http://localhost:8080`. Se a API estiver em outra origem, defina `API_PROXY_TARGET` antes de iniciar o Vite. O valor deve ser a origem da API, sem `/api/v1`.

O frontend usa o login da API. Consulte a [execução do backend](../README.md#como-executar) e, com a carga de demonstração habilitada, entre com a conta descrita no [script de dados mockados](../backend/src/main/resources/dados-mockados.sql).

## Build e publicação

Defina `VITE_API_BASE_URL` antes de executar `npm run build`. Use `/` se o ambiente publicado encaminhar `/api/v1` na mesma origem. Para acessar a API em outra origem, informe a URL base do backend, sem `/api/v1`, e configure o CORS no backend.

Publique o conteúdo de `dist/` e faça as rotas da aplicação, como `/clientes/42`, retornarem `index.html`. O proxy de desenvolvimento do Vite não faz parte do build. A configuração é incorporada ao bundle, então as chaves dos serviços externos pertencem ao backend.

## Telas e integrações

| Tela | Fluxos conectados à API |
| --- | --- |
| **Acesso** | Cadastro e login do tatuador. O token fica em memória. Recarregar a página exige novo login e preserva a URL solicitada. |
| **Início** | Próximos compromissos, acompanhamentos pendentes e lembretes de sessão retornados pelo dashboard. Os lembretes abrem o projeto correspondente. |
| **Agenda** | Listagem e manutenção de sessões e atividades. |
| **Clientes** | Cadastro, edição, ficha do cliente, campos de preferências e abertura de conversa pelo destino retornado pela API. |
| **Projetos** | Cadastro e edição, orçamentos, referências de imagem e anamnese por sessão. |
| **Financeiro** | Registro de pagamentos e gastos, seleção de mês, totais e pendências calculados a partir das movimentações carregadas da API. |

Na Anamnese, o usuário escolhe uma sessão, baixa a ficha com os dados já cadastrados e preenche os demais campos à mão. Depois, pode anexar e baixar o PDF assinado pela ficha do projeto. A geração real depende do APITemplate, e o armazenamento do assinado e das imagens depende do Cloudinary.

## Organização

- `src/App.jsx` controla a sessão de login e monta as rotas. `src/routes.js` concentra os caminhos da navegação.
- `src/views/Workspace.jsx` coordena os repositórios, a navegação e as ações compartilhadas das telas autenticadas. `src/components/WorkspaceLayout.jsx` contém a navegação lateral e a ação de sair.
- Cada tela tem uma View em `src/features/`: `HomeView`, `AgendaView`, `ClientDetailView`, `ProjectDetailView` e `FinanceView`. `src/views/RecordsListView.jsx` reúne pesquisa, filtros e paginação das listas de clientes e projetos.
- `src/features/studio/view/StudioEditorDialog.jsx` renderiza o editor compartilhado. Os campos ficam em `src/features/studio/model/editorFields.js` e as regras de validação e as etapas ficam em `formConfiguration.js`.
- Os módulos em `src/features/` agrupam modelos, repositórios, ViewModels e componentes. A tela de acesso fica em `src/features/auth/view/LocalAccess.jsx`.
- `src/shared/model/http.js` é o cliente Axios compartilhado por todas as integrações com a API. `apiRequest` aceita o contrato dos repositórios com `body`, e `axiosRequest` aceita opções do Axios, como `params` e `responseType` para downloads. Ambos usam a mesma URL base, aplicam o JWT e tratam cancelamento e mensagens de erro.
- `src/ui/` reúne os controles compartilhados. Os tokens visuais ficam em `src/index.css`.

## Verificação

Execute os comandos abaixo na pasta `frontend/`.

```bash
node --test "src/features/**/*.test.js" "src/styles/*.test.js"
npm run test:ui
npm run build
```

Os testes usam respostas simuladas e renderização estática de HTML. A abertura do WhatsApp e os fluxos de arquivo com APITemplate e Cloudinary precisam de uma verificação no navegador com a API em execução.

### Testes de navegador com Playwright

Depois de `npm ci`, execute `npm run test:e2e` na pasta `frontend/`. Para acompanhar as ações no navegador, use `npm run test:e2e:headed`. No Windows, a configuração usa o Edge quando detectado no caminho padrão. Nos demais ambientes, instale o Chromium uma vez com `npx playwright install chromium`.

O Playwright inicia e encerra um Vite separado em `127.0.0.1:18445`. Deixe essa porta livre. Cada teste recebe dados fictícios em memória e intercepta as chamadas HTTP da aplicação. Não é preciso iniciar o backend.

Os cenários em `tests/e2e/app.spec.js` verificam fluxos da interface. A simulação em `tests/e2e/fixture.js` fornece respostas para conflitos de agenda, imagens e documentos. A persistência no banco, a detecção de conflitos pelo servidor e o conteúdo de PDFs reais exigem testes de integração separados.

Se um teste falhar, use `npx playwright show-trace caminho/do/trace.zip` com o caminho indicado pelo Playwright.

### Integração com o Spring Boot

Execute `npm run test:integration` ou `npm run test:integration:headed` na pasta `frontend/`. Use o mesmo navegador da suíte Playwright e JDK 21. Configure `JAVA_HOME` se necessário. Sem essa variável, a suíte procura o JDK 21 em `~/.jdks` e depois usa o Java disponível no sistema. Na primeira execução, o Maven Wrapper pode precisar baixar dependências.

Deixe livres as portas locais 18081 (API) e 18446 (Vite). O Playwright inicia e encerra os dois processos. Os testes usam a API real por meio do proxy do Vite e criam contas fictícias em um H2 em memória. O banco dura apenas enquanto a API de teste estiver rodando. Sair e entrar novamente verifica a persistência entre sessões, sem testar reinicializações do servidor.

A configuração de integração fornece um segredo JWT temporário e desliga as credenciais de Nylas, Cloudinary e APITemplate. A suíte não valida esses provedores.

O cenário `diagnóstico` compara o comportamento real com duas restrições da antiga demonstração. Ele espera HTTP 409 ou 422 ao confirmar uma sessão sem sinal pago ou criar eventos sobrepostos. Se o servidor aceitar essas operações, o diagnóstico falha e o comando retorna código 1. Essas expectativas ainda dependem de uma decisão de negócio. Para repetir apenas os quatro fluxos principais, execute `npm run test:integration -- --grep-invert diagnóstico`.

## Documentação por módulo

- [Clientes e WhatsApp](src/features/clients/README.md)
- [Projetos, imagens e anamnese](src/features/projects/README.md)
- [Agenda inicial e lembretes](src/features/studio/README.md)
- [Financeiro](src/features/finance/README.md)
- [Componentes de interface](src/ui/README.md)
