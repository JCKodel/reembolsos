# Proposta: sistema de pedidos de reembolso

**Cliente:** Grupo Aurora (área Financeira)
**Fornecedor:** equipe interna de sistemas
**Data:** 12/08/2026 · versão 1.1

## Problema

Hoje os reembolsos de despesas chegam por e-mail, com a nota fiscal anexada. O financeiro gasta cerca de dois dias por mês conferindo planilhas, e os colaboradores não sabem em que pé está o pedido.

## O que será entregue

Uma API que o portal interno vai usar para:

1. o colaborador registrar um pedido de reembolso (alimentação, transporte, hospedagem ou quilometragem com carro próprio);
2. o gestor aprovar ou recusar, sempre com motivo na recusa;
3. o financeiro dar a segunda aprovação nos pedidos de valor alto;
4. cada pessoa ver os seus pedidos e a situação de cada um.

## Regras da política de despesas (anexo da política PF-07)

* O pedido precisa ser registrado em até **30 dias corridos** da data da despesa.
* **Alimentação:** teto de **R$ 90,00 por dia**.
* **Quilometragem:** a empresa paga **R$ 1,20 por km** rodado com carro próprio (tabela PF-07, revisada a cada semestre).
* Pedidos acima de **R$ 500,00** precisam de uma segunda aprovação, feita por alguém do **financeiro**, e essa pessoa não pode ser a mesma que aprovou antes.
* Ninguém aprova o próprio pedido.

## Fora desta fase

* Upload da nota fiscal (o portal guarda o arquivo; a API só recebe os dados).
* Integração com o ERP para pagamento: o financeiro exporta à mão por enquanto. Prevista para a fase 2.
* Adiantamentos de viagem.

## Usuários

Cerca de 400 colaboradores, 35 gestores e 4 pessoas do financeiro.
