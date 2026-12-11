import assert from "node:assert/strict";
import { test } from "node:test";
import { aprovar, criar, recusar } from "../src/reembolsos/pedidos.ts";
import { Repositorio } from "../src/reembolsos/repositorio.ts";

const agora = "2026-10-05T12:00:00Z";

function pedido(repo: Repositorio, valor: number) {
  const r = criar(repo, { colaborador: "ana", categoria: "hospedagem", descricao: "hotel", valor, dataDespesa: "2026-10-01" }, agora);
  assert.ok(r.ok);
  return r.valor;
}

test("até R$ 500 o gestor aprova sozinho", () => {
  const repo = new Repositorio();
  const p = pedido(repo, 50_000);
  const r = aprovar(repo, p.id, "bruno", "gestor", agora);
  assert.ok(r.ok);
  assert.equal(r.valor.situacao, "aprovado");
});

test("acima de R$ 500 espera o financeiro, que não pode ser o mesmo aprovador", () => {
  const repo = new Repositorio();
  const p = pedido(repo, 80_000);
  const r1 = aprovar(repo, p.id, "bruno", "gestor", agora);
  assert.ok(r1.ok);
  assert.equal(r1.valor.situacao, "aguardando-financeiro");
  assert.deepEqual(aprovar(repo, p.id, "carla", "gestor", agora), { ok: false, erro: { motivo: "sem-permissao" } });
  const r2 = aprovar(repo, p.id, "dora", "financeiro", agora);
  assert.ok(r2.ok);
  assert.equal(r2.valor.situacao, "aprovado");
});

test("ninguém aprova o próprio pedido", () => {
  const repo = new Repositorio();
  const p = pedido(repo, 1_000);
  assert.deepEqual(aprovar(repo, p.id, "ana", "gestor", agora), { ok: false, erro: { motivo: "auto-aprovacao" } });
});

test("recusar exige motivo guardado e encerra o pedido", () => {
  const repo = new Repositorio();
  const p = pedido(repo, 1_000);
  const r = recusar(repo, p.id, "gestor", "nota fiscal ilegível");
  assert.ok(r.ok);
  assert.equal(r.valor.motivoRecusa, "nota fiscal ilegível");
  assert.deepEqual(aprovar(repo, p.id, "bruno", "gestor", agora), { ok: false, erro: { motivo: "ja-decidido" } });
});
