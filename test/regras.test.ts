import assert from "node:assert/strict";
import { test } from "node:test";
import { diasEntre, precisaDoFinanceiro, validar, valorDoPedido } from "../src/reembolsos/regras.ts";

const hoje = "2026-10-05";

test("quilometragem vira valor pelos km", () => {
  assert.equal(valorDoPedido({ colaborador: "ana", categoria: "quilometragem", descricao: "visita", km: 100, dataDespesa: hoje }), 12_000);
});

test("despesa com mais de 30 dias é recusada", () => {
  const r = validar({ colaborador: "ana", categoria: "transporte", descricao: "táxi", valor: 5_000, dataDespesa: "2026-09-01" }, hoje);
  assert.deepEqual(r, { motivo: "fora-do-prazo", dias: 34 });
});

test("despesa de exatamente 30 dias passa", () => {
  assert.equal(validar({ colaborador: "ana", categoria: "transporte", descricao: "táxi", valor: 5_000, dataDespesa: "2026-09-05" }, hoje), null);
});

test("alimentação acima do teto diário é recusada", () => {
  const r = validar({ colaborador: "ana", categoria: "alimentacao", descricao: "jantar", valor: 9_001, dataDespesa: hoje }, hoje);
  assert.deepEqual(r, { motivo: "acima-do-teto", teto: 9_000 });
});

test("data futura é recusada", () => {
  assert.deepEqual(validar({ colaborador: "ana", categoria: "transporte", descricao: "x", valor: 100, dataDespesa: "2026-10-06" }, hoje), { motivo: "data-futura" });
});

test("acima de R$ 500 precisa do financeiro", () => {
  assert.equal(precisaDoFinanceiro(50_000), false);
  assert.equal(precisaDoFinanceiro(50_001), true);
});

test("dias entre datas ignora o horário", () => {
  assert.equal(diasEntre("2026-10-01T23:00:00Z", "2026-10-02T01:00:00Z"), 1);
});
