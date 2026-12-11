# reembolsos

API de pedidos de reembolso. Node 24, TypeScript sem build, sem dependências.

## Como provar que está pronto

- `npm test` passa inteiro.

## Padrões

- Antes de mexer no módulo de reembolsos (`src/reembolsos/`), leia `docs/modulos/reembolsos.md`.
- Valor em dinheiro é sempre inteiro, em centavos.
- Toda regra de negócio fica em `src/reembolsos/regras.ts`.
- Todo número de regra leva um comentário com quem decidiu e quando. Se você não sabe, escreva `// origem: a confirmar`.
- Toda recusa nova tem dois testes: um da regra, em `test/regras.test.ts`, e um pela API, em `test/servidor.test.ts`.
- Toda mudança de regra entra no `CHANGELOG.md`, em uma linha, para quem não programa.

## Não faça

- Não instale dependências.
- Não faça commit.
