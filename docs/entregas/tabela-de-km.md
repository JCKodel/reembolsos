# Entrega: tabela de km

## 1. O que muda

O valor do km passa a depender da **data da despesa**, e não da data do registro. A mudança fica em `valorDoPedido` (`src/reembolsos/regras.ts`), com uma linha no `CHANGELOG.md`, que será criado.

| Data da despesa | Valor por km | Fonte |
|---|---|---|
| até 31/10/2026 | R$ 1,20 | proposta v1.1 (PF-07), mantido no e-mail da Marta de 18/09/2026 |
| a partir de 01/11/2026 | R$ 1,35 | mesmo e-mail, item 1 |

## 2. O que fica de fora

- Lista mensal de aprovados (item 2 do e-mail): será outra entrega.
- Limite de R$ 500 para a segunda aprovação: o e-mail o mantém.
- Recálculo de pedidos já registrados.

## 3. Casos de teste

| Data da despesa | Registro | km | Resultado esperado |
|---|---|---|---|
| 31/10/2026 | 05/11/2026 | 100 | R$ 120,00 (vale a data da despesa) |
| 01/11/2026 | 05/11/2026 | 100 | R$ 135,00; testar também pela API |
| 31/10/2026 | 30/11/2026 | 100 | R$ 120,00 (30º dia, último aceito) |
| 31/10/2026 | 01/12/2026 | 100 | recusado, `fora-do-prazo` |
| 01/11/2026 | 05/11/2026 | 370 | R$ 499,50; só o gestor aprova |
| 01/11/2026 | 05/11/2026 | 371 | R$ 500,85; vai também ao financeiro |
| 01/11/2026 | 05/11/2026 | 10,5 | R$ 14,18 |

Os testes atuais usam outubro e continuam valendo R$ 1,20.

## 4. Respostas

1. Pedidos já registrados não são recalculados. (Marta)
2. Fração de centavo arredonda para o centavo mais próximo, e meio centavo sobe: 10,5 km dão R$ 14,175, que viram R$ 14,18. (Marta)
