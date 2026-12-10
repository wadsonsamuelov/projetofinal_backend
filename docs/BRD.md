# Business Requirements Document - Fintrack

## 1. Introdução
O Fintrack é um sistema de gestão financeira pessoal destinado a usuários que precisam organizar contas e acompanhar receitas e despesas.

## 2. Objetivo do documento
Formalizar os requisitos de negócio, regras operacionais e critérios de sucesso da solução.

## 3. Escopo
Inclui cadastro e autenticação de usuários, contas financeiras, transações e painel de resumo. Fora do escopo: integrações bancárias abertas, importação OFX, investimentos, compartilhamento entre usuários e cobrança.

## 4. Problema e oportunidade
Planilhas isoladas dificultam atualizar saldos, categorizar gastos e localizar inconsistências. O sistema oferece uma interface integrada com persistência e relatórios básicos.

## 5. Objetivos de negócio
- Reduzir erros de registro manual.
- Permitir visualização imediata do saldo consolidado.
- Centralizar receitas e despesas por conta e categoria.
- Tornar o histórico consultável e filtrável.

## 6. Stakeholders
Usuário final, desenvolvedor responsável, professor avaliador e administrador da implantação.

## 7. Requisitos de negócio
- RB01: o usuário deve possuir conta própria autenticada.
- RB02: o usuário gerencia somente seus dados.
- RB03: valores são armazenados em centavos.
- RB04: transações devem estar vinculadas a uma conta do usuário.
- RB05: contas com transações não podem ser excluídas.
- RB06: receitas aumentam o saldo e despesas reduzem.

## 8. Regras de negócio
- RN01: e-mail único e normalizado.
- RN02: senha com mínimo de 8 caracteres no cadastro.
- RN03: conta não pode ter nome duplicado para o mesmo usuário.
- RN04: transação não pode ter valor menor ou igual a zero.
- RN05: categoria e data são obrigatórias.
- RN06: conta excluída exige ausência de transações.

## 9. Fluxos
Login -> seleção da conta -> registro da transação -> atualização do saldo -> consulta no painel.

## 10. Critérios de sucesso
- 100% dos testes existentes aprovados.
- CRUD de contas e transações funcionando.
- Usuário não autenticado recebe 401.
- Dados persistidos em SQLite.
