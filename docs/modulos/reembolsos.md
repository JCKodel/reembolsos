# Módulo reembolsos

## O que faz

O módulo recebe pedidos de reembolso de alimentação, transporte, hospedagem e quilometragem e recusa na entrada os que ferem as regras. Cada pedido aceito espera a decisão de um gestor ou do financeiro, e os acima de R$ 500,00 só são aprovados com o aval do financeiro. Os pedidos ficam só na memória e se perdem quando o servidor reinicia.

## Regras de negócio

A tabela descreve o que o código faz hoje; alguns pontos [contrariam os documentos](#onde-o-código-e-os-documentos-discordam). Os caminhos sem pasta partem de `src/reembolsos/`.

| Regra | Onde |
|---|---|
| Só valem as quatro categorias acima. | `regras.ts:39` |
| O valor é um inteiro em centavos, maior que zero. | `regras.ts:41` |
| Quilometragem paga conforme a data da despesa, não a do registro: R$ 1,20 por km até 31/10/2026 e R$ 1,35 a partir de 01/11/2026. Um valor enviado junto é ignorado. | `regras.ts:7`, `regras.ts:9`, `regras.ts:10`, `regras.ts:27` |
| O valor da quilometragem é arredondado para o centavo mais próximo; meio centavo sobe. | `regras.ts:28`, `regras.ts:35` |
| A data da despesa não pode ser futura. | `regras.ts:43` |
| A despesa vale por até 30 dias, contados até a criação do pedido. | `regras.ts:5`, `regras.ts:44` |
| Alimentação tem teto de R$ 90,00 por pedido. | `regras.ts:11`, `regras.ts:45` |
| Ninguém aprova o próprio pedido. | `pedidos.ts:28` |
| Quem tem papel de colaborador não aprova nem recusa. | `pedidos.ts:31`, `pedidos.ts:51` |
| Até R$ 500,00, uma aprovação basta. | `regras.ts:4`, `regras.ts:52`, `pedidos.ts:33` |
| Acima disso, a aprovação do gestor manda o pedido ao financeiro. | `pedidos.ts:33`, `pedidos.ts:38` |
| Se o financeiro aprova primeiro, o pedido é aprovado na hora, em qualquer valor. | `pedidos.ts:33` |
| Quem deu a primeira aprovação não dá a segunda. | `pedidos.ts:39` |
| Pedido aprovado ou recusado não muda mais. | `pedidos.ts:45`, `pedidos.ts:52` |

## Onde o código e os documentos discordam

Ninguém decidiu ainda qual lado vale. Antes de mudar um destes pontos, pergunte.

| Assunto | O código | Os documentos |
|---|---|---|
| Teto de alimentação | R$ 90,00 por pedido: dois pedidos de R$ 90,00 no mesmo dia passam (`regras.ts:45`). | R$ 90,00 por dia ([proposta]). |
| Pedido acima de R$ 500,00 | Se o financeiro aprova primeiro, basta essa aprovação (`pedidos.ts:33`). | Precisa de uma segunda aprovação, do financeiro, dada por pessoa diferente da primeira ([proposta]). |
| Motivo da recusa | Aceita motivo vazio (`pedidos.ts:54`, `src/rotas.ts:49`). | "Sempre com motivo na recusa" ([proposta]). |
| Quem aprova | Qualquer papel que não seja "colaborador", mesmo desconhecido (`pedidos.ts:31`). | O gestor e, na segunda aprovação, o financeiro ([proposta]). |
| Lista dos aprovados no mês | Filtra por situação e colaborador, mas não por mês (`src/rotas.ts:36`). | O financeiro pede essa lista, com colaborador, categoria e valor, para o lançamento manual ([e-mail]). |

## De onde vêm os números

| Número | Origem |
|---|---|
| 30 dias de prazo | Política de despesas PF-07, que fala em dias corridos ([proposta]). |
| R$ 1,20 por km, até 31/10/2026 | Tabela da PF-07, revisada a cada semestre ([proposta]). Marta Ribeiro manteve o valor para essas despesas em 18/09/2026 ([e-mail]). |
| R$ 1,35 por km, a partir de 01/11/2026 | Decidido em reunião de 17/09/2026, segundo Marta Ribeiro ([e-mail]). |
| R$ 90,00 de alimentação | PF-07 ([proposta]). |
| R$ 500,00 para uma aprovação só | PF-07 ([proposta]). Marta Ribeiro confirmou em 18/09/2026 que continua igual ([e-mail]). |

## Em aberto

Nem o código nem os documentos respondem:

1. Por que esses valores? A PF-07 é citada, mas não está em `context/recebidos/`.
2. Por que só a alimentação tem teto?
3. Um gestor pode recusar o próprio pedido (`pedidos.ts:48`)? A proposta só proíbe aprovar.
4. A recusa deve registrar quem a fez (`pedidos.ts:48`)? Hoje não registra.
5. Uma data ilegível, como "abc", deve ser aceita (`regras.ts:42`)? Hoje é.
6. O "hoje" deve seguir o horário UTC (`regras.ts:21`, `src/servidor.ts:5`)? No horário de Brasília, o dia vira às 21h.
7. Quem confere o papel do usuário? Ele vem de um cabeçalho em que a API confia (`src/rotas.ts:24`).
8. Na lista dos aprovados, o mês é o da despesa, o do pedido ou o da aprovação? O e-mail não diz, e deixa o formato para depois.

[proposta]: ../../context/recebidos/proposta-reembolsos.pdf
[e-mail]: ../../context/recebidos/2026-09-18-email-financeiro.eml
