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

- `src/App.jsx` compõe as telas e rotas. Os módulos em `src/features/` agrupam modelos, repositórios, ViewModels e componentes.
- `src/shared/model/axiosRequest.js` é o cliente Axios para novas integrações. Imagens, Anamnese e WhatsApp já o usam. Ele aplica a URL base, o JWT e as mensagens de erro compartilhadas.
- `src/shared/model/http.js` mantém as integrações existentes com `fetch`, incluindo login, clientes, projetos, agenda, financeiro e dashboard.
- `src/ui/` reúne os controles compartilhados. Os tokens visuais ficam em `src/index.css`.

## Verificação

Execute os comandos abaixo na pasta `frontend/`.

```bash
node --test "src/features/**/*.test.js" "src/styles/*.test.js"
npm run test:ui
npm run build
```

Os testes usam respostas simuladas e renderização estática de HTML. A abertura do WhatsApp e os fluxos de arquivo com APITemplate e Cloudinary precisam de uma verificação no navegador com a API em execução.

## Documentação por módulo

- [Clientes e WhatsApp](src/features/clients/README.md)
- [Projetos, imagens e anamnese](src/features/projects/README.md)
- [Agenda inicial e lembretes](src/features/studio/README.md)
- [Financeiro](src/features/finance/README.md)
- [Componentes de interface](src/ui/README.md)
