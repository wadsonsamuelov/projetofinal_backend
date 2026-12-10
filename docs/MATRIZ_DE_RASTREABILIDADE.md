# Matriz de rastreabilidade

| Exigência | Requisito | Componente/Evidência | Validação |
|---|---|---|---|
| BRD | RB01-RB06 | `docs/BRD.md` | Implementado; PDF pendente/gerado conforme ferramenta disponível |
| ERS | RF01-RF08/RNF01-RNF06 | `docs/ERS.md` | Implementado; PDF pendente/gerado conforme ferramenta disponível |
| Autenticação | RF02/RNF01 | `backend/src/api/app.ts` | Validado por testes |
| Contas CRUD | RF04/RN03/RN06 | `backend/src/api/app.ts` | Validado por testes |
| Transações CRUD | RF05/RN04/RN05 | `backend/src/api/app.ts` | Validado por testes |
| Dashboard | RF07 | `/api/dashboard` | Implementado; validação HTTP principal pendente |
| Swagger | RNF05 | `/docs`, `/openapi.json` | Implementado; Swagger iniciado em execução |
| Docker | RNF05 | `docker-compose.yml` | Configuração criada; daemon não disponível no ambiente |
| Testes | Todos | `backend/tests/api.test.ts` | 10 testes aprovados |
| Frontend | RF01-RF07 | `frontend/src/App.tsx` | Build aprovado |
