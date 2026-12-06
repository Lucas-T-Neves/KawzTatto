# Kawz Tattoo API

Backend REST do Kawz Tattoo para gestão de um estúdio de tatuagem.

A versão atual substitui a antiga funcionalidade de contratos por **anamneses vinculadas às sessões**. Esta branch será apresentada localmente, sem deploy nesta etapa. Nenhum secret é versionado.

## Stack

- Java 21;
- Spring Boot 4.1.1;
- Spring Web MVC;
- Spring Data JPA / Hibernate;
- Spring Security com JWT;
- H2 para desenvolvimento, apresentação e testes;
- MySQL 8+ como opção de banco persistente;
- OpenAPI / Swagger;
- Maven Wrapper.

As integrações externas são opcionais: APITemplate.io, Cloudinary e Nylas.

## Pré-requisitos

É necessário ter instalado:

- JDK 21 completo, incluindo `javac`;
- Git.

O projeto usa Maven Wrapper. Não é necessário instalar Maven globalmente.

## Inicialização local

Entre no diretório do backend:

```bash
cd backend
```

Defina um segredo JWT local com pelo menos 32 caracteres:

```bash
export JWT_SECRET='kawz-local-secret-com-pelo-menos-32-caracteres'
```

Inicie com o perfil `local`:

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

No Windows PowerShell:

```powershell
$env:JWT_SECRET='kawz-local-secret-com-pelo-menos-32-caracteres'
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=local
```

A API inicia por padrão em:

```text
http://localhost:8080
```

O perfil `local` usa H2 em memória e carrega os dados fictícios de `src/main/resources/dados-mockados.sql`. Ao reiniciar a aplicação, o banco em memória é recriado.

## Configuração

O arquivo principal `src/main/resources/application.yml` não faz parte desta branch. A configuração é fornecida pelo perfil utilizado e por variáveis de ambiente. Não coloque credenciais reais em arquivos versionados.

O arquivo `.env.example` lista as variáveis disponíveis. Para usar um `.env` apenas na máquina local:

```bash
cp .env.example .env
set -a
. ./.env
set +a
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

O `.env` preenchido deve permanecer ignorado pelo Git.

### Variáveis principais

```bash
JWT_SECRET='segredo-local-com-no-minimo-32-caracteres'
JWT_EXPIRA_MINUTOS=480
SERVER_PORT=8080
```

### Integrações opcionais

```bash
APITEMPLATE_BASE_URL=https://rest.apitemplate.io
APITEMPLATE_API_KEY=
APITEMPLATE_TEMPLATE_ID=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_PASTA=kawz-tattoo

NYLAS_BASE_URL=https://api.us.nylas.com
NYLAS_API_KEY=
NYLAS_GRANT_ID=
NYLAS_CALENDAR_ID=primary
NYLAS_FUSO=America/Sao_Paulo
NYLAS_DURACAO_HORAS=3
```

Sem credenciais externas:

- o Nylas fica inativo, mas a sessão continua sendo persistida;
- o APITemplate retorna `502` quando a geração de PDF é solicitada;
- o Cloudinary retorna `502` quando upload ou remoção são solicitados.

## Banco de dados

Nesta etapa, o banco antigo deve ser recriado. A branch não possui migrações incrementais.

### H2 para apresentação

Para H2 em memória, use o perfil `local`.

Para uma base H2 persistente entre reinicializações, use o perfil `prod`:

```bash
export JWT_SECRET='kawz-local-secret-com-pelo-menos-32-caracteres'
./mvnw spring-boot:run -Dspring-boot.run.profiles=prod
```

O perfil `prod` grava os arquivos em `backend/data/`. Apesar do nome, ele é apenas uma configuração local de apresentação, não uma configuração de produção operacional.

Para recriar a base persistente do zero, pare a aplicação e remova os arquivos:

```bash
rm -rf data
```

### MySQL opcional

Crie um banco vazio e execute o schema atual:

```bash
mysql -u SEU_USUARIO -p NOME_DO_BANCO < db/schema.sql
```

Depois configure:

```bash
export DATABASE_URL='jdbc:mysql://localhost:3306/NOME_DO_BANCO'
export DATABASE_USERNAME='SEU_USUARIO'
export DATABASE_PASSWORD='SUA_SENHA'
export DDL_AUTO='validate'
```

O banco deve ser novo e compatível com `db/schema.sql`. Esta branch não converte automaticamente estruturas antigas de contratos ou anamneses.

## Principais endpoints

Todas as rotas abaixo exigem `Authorization: Bearer <token>`, exceto cadastro, login e documentação OpenAPI.

### Autenticação e tatuadores

```text
POST   /api/v1/tatuadores
POST   /api/v1/tatuadores/autenticacao
GET    /api/v1/tatuadores
GET    /api/v1/tatuadores/{id}
GET    /api/v1/tatuadores/me
PUT    /api/v1/tatuadores/{id}
DELETE /api/v1/tatuadores/{id}
```

### Clientes

```text
GET    /api/v1/clientes
POST   /api/v1/clientes
GET    /api/v1/clientes/{id}
PUT    /api/v1/clientes/{id}
DELETE /api/v1/clientes/{id}
GET    /api/v1/clientes/{clienteId}/preferencias
PUT    /api/v1/clientes/{clienteId}/preferencias
GET    /api/v1/clientes/{clienteId}/projetos
GET    /api/v1/clientes/{clienteId}/sessoes
GET    /api/v1/clientes/{clienteId}/follow-ups
GET    /api/v1/clientes/{clienteId}/conversa
```

### Projetos e características

```text
GET    /api/v1/projetos
POST   /api/v1/projetos
GET    /api/v1/projetos/{id}
PUT    /api/v1/projetos/{id}
PATCH  /api/v1/projetos/{id}/status
DELETE /api/v1/projetos/{id}
GET    /api/v1/projetos/{projetoId}/detalhado
GET    /api/v1/projetos/{projetoId}/caracteristicas
PUT    /api/v1/projetos/{projetoId}/caracteristicas
GET    /api/v1/projetos/{projetoId}/sessoes
GET    /api/v1/projetos/{projetoId}/follow-ups
GET    /api/v1/projetos/{projetoId}/anamneses
```

### Sessões e anamneses

Uma sessão pode ter no máximo uma anamnese.

```text
GET    /api/v1/sessoes
POST   /api/v1/sessoes
GET    /api/v1/sessoes/{id}
PUT    /api/v1/sessoes/{id}
PATCH  /api/v1/sessoes/{id}/remarcar
DELETE /api/v1/sessoes/{id}
GET    /api/v1/sessoes/calendario

GET    /api/v1/sessoes/{sessaoId}/anamnese
POST   /api/v1/sessoes/{sessaoId}/anamnese
GET    /api/v1/anamneses/{id}
POST   /api/v1/anamneses/{id}/pdf
GET    /api/v1/anamneses/{id}/download
POST   /api/v1/anamneses/{id}/documento-assinado
DELETE /api/v1/anamneses/{id}/documento-assinado
DELETE /api/v1/anamneses/{id}
```

Documento assinado via multipart:

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -F "arquivo=@documento.pdf" \
  http://localhost:8080/api/v1/anamneses/1/documento-assinado
```

Geração de PDF:

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:8080/api/v1/anamneses/1/pdf
```

### Agenda e follow-ups

```text
GET    /api/v1/atividades/{id}
POST   /api/v1/atividades
PUT    /api/v1/atividades/{id}
DELETE /api/v1/atividades/{id}
GET    /api/v1/tatuadores/{tatuadorId}/atividades
GET    /api/v1/tatuadores/{tatuadorId}/follow-ups
GET    /api/v1/follow-ups
POST   /api/v1/follow-ups
GET    /api/v1/follow-ups/{id}
PUT    /api/v1/follow-ups/{id}
DELETE /api/v1/follow-ups/{id}
```

### Financeiro, imagens e dashboard

```text
GET    /api/v1/movimentacoes
POST   /api/v1/movimentacoes
GET    /api/v1/movimentacoes/{id}
PUT    /api/v1/movimentacoes/{id}
DELETE /api/v1/movimentacoes/{id}
GET    /api/v1/movimentacoes/resumo?mes=2026-10
GET    /api/v1/projetos/{projetoId}/movimentacoes
GET    /api/v1/clientes/{clienteId}/movimentacoes
GET    /api/v1/projetos/{projetoId}/imagens
POST   /api/v1/projetos/{projetoId}/imagens
POST   /api/v1/projetos/{projetoId}/imagens/lote
GET    /api/v1/imagens/{id}
GET    /api/v1/imagens/{id}/download
DELETE /api/v1/imagens/{id}
GET    /api/v1/dashboard
```

Upload de imagem de referência:

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -F "arquivo=@referencia.png" \
  http://localhost:8080/api/v1/projetos/1/imagens
```

O backend aceita PNG, JPEG, GIF e WebP, com até 10 MB por arquivo e até 10 arquivos no lote. A validação binária ocorre antes do envio ao Cloudinary.

## OpenAPI e tratamento de erros

Com a aplicação em execução:

```text
Swagger UI: http://localhost:8080/swagger-ui.html
OpenAPI:    http://localhost:8080/v3/api-docs
```

Os erros seguem `ProblemDetail`:

- `400`: payload ou formato inválido;
- `401`: token ausente, inválido ou expirado;
- `404`: recurso inexistente ou pertencente a outro tatuador;
- `422`: regra de negócio ou validação de conteúdo;
- `502`: integração externa indisponível ou sem configuração.

## Testes

```bash
cd backend
./mvnw clean test
```

Os testes internos usam H2, mocks e servidores falsos. Os testes externos de Cloudinary, Nylas e APITemplate só devem ser executados quando as credenciais estiverem configuradas no ambiente local.

A configuração de testes fica em `src/test/resources/application-test.yml` e usa valores fictícios. Ela não contém credenciais reais.

## Contratos removidos

Contratos não fazem mais parte da API atual. Foram removidos endpoints, entidades, serviços, fixtures e referências de frontend. A funcionalidade foi reorganizada em anamneses por sessão, com geração de PDF e upload de documento assinado.
