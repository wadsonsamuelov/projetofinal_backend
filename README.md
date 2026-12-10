# Fintrack - Finanças Pessoais

Fintrack é uma aplicação web para cadastro de contas financeiras, registro de receitas e despesas e consulta de saldo.

## Tecnologias
- Backend: Node.js 20, TypeScript, Express 5
- Banco: SQLite com better-sqlite3 (SQL relacional em volume Docker)
- Frontend: React 19, TypeScript, Vite
- Segurança: bcrypt, JWT, Helmet, CORS
- Documentação: Swagger UI
- Testes: Node Test Runner e Supertest
- Infraestrutura: Docker Compose

> Decisão técnica: o ambiente não possuía .NET/Docker CLI no momento da implementação. A solução utiliza Node.js/TypeScript, stack coerente com o objetivo acadêmico e preservando REST, ORM/SQL relacional, testes e arquitetura em camadas.

## Pré-requisitos
- Node.js 20+
- npm 10+
- Docker Desktop ou Docker Engine com Compose, para execução em container

## Configuração
```bash
cp .env.example .env
```
Altere `JWT_SECRET` e `DEMO_PASSWORD`. Nunca versionar o `.env`.

## Execução local
```bash
npm install
npm run dev
npm run dev --workspace frontend
```
- Frontend: http://localhost:5173
- API: http://localhost:3000
- Swagger: http://localhost:3000/docs

## Docker Compose
```bash
docker compose up --build
```
- Frontend: http://localhost:5173
- API: http://localhost:3000
- Volume persistente: `fintrack-data`

## Banco de dados
O banco SQLite é criado automaticamente e possui migrations SQL idempotentes no módulo de infraestrutura. O arquivo fica em `./data/fintrack.db` localmente ou em `/data/fintrack.db` no container.

## Testes
```bash
npm test
npm run build --workspace backend
npm run build --workspace frontend
```

## Conta demonstrativa
- E-mail: `demo@fintrack.local`
- Senha: definida por `DEMO_PASSWORD` (padrão seguro fornecido no `.env.example`)

## Estrutura
```text
backend/src/domain
backend/src/application
backend/src/infrastructure
backend/src/api
backend/tests
frontend/src
docs/
```

## Documentação acadêmica
- [BRD](/docs/BRD.md)
- [ERS](/docs/ERS.md)
- [Evidências](/docs/EVIDENCIAS_DO_PROJETO.md)
- [Matriz de rastreabilidade](/docs/MATRIZ_DE_RASTREABILIDADE.md)
- [Planejamento](/docs/planejamento/PLANO.md)
- [Roteiro de apresentação](/docs/ROTEIRO_APRESENTACAO.md)
