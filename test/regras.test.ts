import assert from "node:assert/strict";
import { test } from "node:test";
import { diasEntre, precisaDoFinanceiro, validar, valorDoPedido } from "../src/reembolsos/regras.ts";

const hoje = "2026-10-05";

test("quilometragem vira valor pelos km", () => {
  assert.equal(valorDoPedido({ colaborador: "ana", categoria: "quilometragem", descricao: "visita", km: 100, dataDespesa: hoje }), 12_000);
});

const kmEm = (dataDespesa: string, km: number) =>
  ({ colaborador: "ana", categoria: "quilometragem", descricao: "visita", km, dataDespesa }) as const;

test("km: despesa de 31/10 registrada em 05/11, 100 km = R$ 120,00", () => {
  const novo = kmEm("2026-10-31", 100);
  assert.equal(validar(novo, "2026-11-05"), null);
  assert.equal(valorDoPedido(novo), 12_000);
});

test("km: despesa de 01/11 registrada em 05/11, 100 km = R$ 135,00", () => {
  const novo = kmEm("2026-11-01", 100);
  assert.equal(validar(novo, "2026-11-05"), null);
  assert.equal(valorDoPedido(novo), 13_500);
});

test("km: despesa de 31/10 registrada em 30/11 (30º dia) é aceita a R$ 120,00", () => {
  const novo = kmEm("2026-10-31", 100);
  assert.equal(validar(novo, "2026-11-30"), null);
  assert.equal(valorDoPedido(novo), 12_000);
});

test("km: despesa de 31/10 registrada em 01/12 é recusada, fora-do-prazo", () => {
  assert.deepEqual(validar(kmEm("2026-10-31", 100), "2026-12-01"), { motivo: "fora-do-prazo", dias: 31 });
});

test("km: despesa de 01/11 registrada em 05/11, 10,5 km = R$ 14,18", () => {
  const novo = kmEm("2026-11-01", 10.5);
  assert.equal(validar(novo, "2026-11-05"), null);
  assert.equal(valorDoPedido(novo), 1_418);
});

test("km: meio centavo sempre sobe, sem erro de ponto flutuante", () => {
  for (let decimos = 1; decimos <= 20_000; decimos++) {
    assert.equal(valorDoPedido(kmEm("2026-11-01", decimos / 10)), Math.floor((decimos * 135 + 5) / 10), `${decimos / 10} km`);
  }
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
