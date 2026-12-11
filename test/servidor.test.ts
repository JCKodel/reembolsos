import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { criarServidor } from "../src/servidor.ts";

const servidor = criarServidor(() => "2026-10-05T12:00:00Z");
let base = "";

before(async () => {
  await new Promise<void>((ok) => servidor.listen(0, ok));
  base = `http://localhost:${(servidor.address() as AddressInfo).port}`;
});
after(() => servidor.close());

const como = (usuario: string, papel: string) => ({ "x-usuario": usuario, "x-papel": papel, "content-type": "application/json" });

test("cria, lista e aprova um pedido pela API", async () => {
  const criado = await fetch(`${base}/pedidos`, {
    method: "POST",
    headers: como("ana", "colaborador"),
    body: JSON.stringify({ categoria: "quilometragem", descricao: "visita a cliente", km: 50, dataDespesa: "2026-10-03" }),
  });
  assert.equal(criado.status, 201);
  const pedido = await criado.json();
  assert.equal(pedido.valor, 6_000);

  const minhas = await (await fetch(`${base}/pedidos`, { headers: como("ana", "colaborador") })).json();
  assert.equal(minhas.length, 1);

  const aprovado = await fetch(`${base}/pedidos/${pedido.id}/aprovar`, { method: "POST", headers: como("bruno", "gestor") });
  assert.equal((await aprovado.json()).situacao, "aprovado");
});

test("km pela API: despesa de 01/11 registrada em 05/11, 100 km = R$ 135,00", async () => {
  const emNovembro = criarServidor(() => "2026-11-05T12:00:00Z");
  await new Promise<void>((ok) => emNovembro.listen(0, ok));
  try {
    const r = await fetch(`http://localhost:${(emNovembro.address() as AddressInfo).port}/pedidos`, {
      method: "POST",
      headers: como("ana", "colaborador"),
      body: JSON.stringify({ categoria: "quilometragem", descricao: "visita a cliente", km: 100, dataDespesa: "2026-11-01" }),
    });
    assert.equal(r.status, 201);
    assert.equal((await r.json()).valor, 13_500);
  } finally {
    emNovembro.close();
  }
});

test("pedido fora do prazo volta 422 com o motivo", async () => {
  const r = await fetch(`${base}/pedidos`, {
    method: "POST",
    headers: como("ana", "colaborador"),
    body: JSON.stringify({ categoria: "transporte", descricao: "táxi", valor: 3_000, dataDespesa: "2026-08-01" }),
  });
  assert.equal(r.status, 422);
  assert.equal((await r.json()).motivo, "fora-do-prazo");
});
