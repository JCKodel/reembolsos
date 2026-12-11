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

function pedidoDeKm(repo: Repositorio, km: number) {
  const novo = { colaborador: "ana", categoria: "quilometragem", descricao: "visita", km, dataDespesa: "2026-11-01" } as const;
  const r = criar(repo, novo, "2026-11-05T12:00:00Z");
  assert.ok(r.ok);
  return r.valor;
}

test("km: despesa de 01/11, 370 km = R$ 499,50 e só o gestor aprova", () => {
  const repo = new Repositorio();
  const p = pedidoDeKm(repo, 370);
  assert.equal(p.valor, 49_950);
  const r = aprovar(repo, p.id, "bruno", "gestor", "2026-11-05T13:00:00Z");
  assert.ok(r.ok);
  assert.equal(r.valor.situacao, "aprovado");
});

test("km: despesa de 01/11, 371 km = R$ 500,85 e vai também ao financeiro", () => {
  const repo = new Repositorio();
  const p = pedidoDeKm(repo, 371);
  assert.equal(p.valor, 50_085);
  const r1 = aprovar(repo, p.id, "bruno", "gestor", "2026-11-05T13:00:00Z");
  assert.ok(r1.ok);
  assert.equal(r1.valor.situacao, "aguardando-financeiro");
  const r2 = aprovar(repo, p.id, "dora", "financeiro", "2026-11-05T14:00:00Z");
  assert.ok(r2.ok);
  assert.equal(r2.valor.situacao, "aprovado");
});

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
