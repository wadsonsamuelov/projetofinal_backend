# Documento de Especificação de Requisitos de Software - Fintrack

## Introdução e objetivo
Especificar formalmente o comportamento do sistema Fintrack e os requisitos verificáveis.

## Escopo
Aplicação web multiusuário de finanças pessoais com API REST protegida por JWT.

## Definições
- CRUD: Create, Read, Update, Delete.
- JWT: JSON Web Token.
- API: interface HTTP para integração.
- Centavo: unidade inteira usada para evitar problemas de ponto flutuante.

## Usuários
- Usuário autenticado: gerencia contas e transações.
- Usuário não autenticado: acessa login e cadastro.

## Requisitos funcionais
- RF01 - Cadastro: o usuário fornece nome, e-mail e senha; aceita somente dados válidos.
- RF02 - Login: credenciais válidas retornam JWT.
- RF03 - Logout: invalida a sessão no frontend e encerra o uso do token.
- RF04 - Conta: cadastrar, listar, consultar, atualizar e excluir conta própria.
- RF05 - Transação: cadastrar, listar, consultar, atualizar e excluir transação própria.
- RF06 - Filtros: listar transações por tipo e conta, com paginação.
- RF07 - Dashboard: apresentar saldo, receitas e despesas.
- RF08 - Validação: entradas inválidas retornam 400.

## Requisitos não funcionais
- RNF01 Segurança: senhas com bcrypt e endpoints protegidos por JWT.
- RNF02 Integridade: chave estrangeira habilitada e exclusão de conta protegida.
- RNF03 Usabilidade: interface responsiva e erros compreensíveis.
- RNF04 Desempenho: listagem atende até 100 registros por página.
- RNF05 Portabilidade: execução local e Docker Compose.
- RNF06 Observabilidade: health check e respostas Problem Details.

## Regras de negócio
RN01-RN06 do BRD, rastreadas aos endpoints e testes.

## Diagramas
Ver `docs/diagramas/`.
