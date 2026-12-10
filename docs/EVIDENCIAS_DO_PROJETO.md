# Evidências do Projeto Fintrack

## Identificação
- Projeto: Fintrack - Finanças Pessoais
- Stack: Node.js, TypeScript, Express, SQLite, React, Vite
- Evidência obtida em: 10/12/2026

## Evidências verificadas

### Compilações
- Backend: `npm run build --workspace backend` — aprovado.
- Frontend: `npm run build --workspace frontend` — aprovado.

### Testes
Comando: `npm test`

Resultado real:
- 10 testes executados
- 10 aprovados
- 0 reprovados

Casos cobrem login válido e inválido, autorização, CRUD de contas, validação, consulta inexistente e regra de integridade de conta.

### API em execução
- Health check: `GET /api/health` retornou `{"status":"ok"}`.
- Login demonstrativo: retornou JWT válido.
- Recurso protegido: `GET /api/accounts` com Bearer retornou a conta principal persistida.

### Docker
- Arquivos `docker-compose.yml` e Dockerfiles foram criados.
- Docker Compose não pôde ser iniciado neste ambiente porque o Docker CLI/daemon não está disponível.
- Não foi registrada como aprovação uma inicialização de contêiner não realizada.

### Pendências manuais
- Captura visual do frontend em navegador.
- Execução física do Docker Compose em máquina com Docker disponível.
- Captura final do Swagger em navegador.

## Limitações
- A versão .NET não foi instalada porque o ambiente solicitou senha sudo não disponível na sessão.
- SQLite foi usado em volume Docker em substituição a PostgreSQL, por não haver Docker funcional no ambiente.
