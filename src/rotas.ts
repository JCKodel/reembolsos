import type { IncomingMessage, ServerResponse } from "node:http";
import { aprovar, criar, recusar } from "./reembolsos/pedidos.ts";
import type { Repositorio } from "./reembolsos/repositorio.ts";
import type { Papel } from "./reembolsos/tipos.ts";

type Relogio = () => string;

async function corpo(req: IncomingMessage): Promise<any> {
  let texto = "";
  for await (const parte of req) texto += parte;
  return texto ? JSON.parse(texto) : {};
}

function responder(res: ServerResponse, status: number, dados: unknown) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(dados));
}

export function rotas(repo: Repositorio, agora: Relogio) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const partes = url.pathname.split("/").filter(Boolean);
    const usuario = String(req.headers["x-usuario"] ?? "");
    const papel = String(req.headers["x-papel"] ?? "colaborador") as Papel;

    try {
      if (req.method === "GET" && url.pathname === "/saude") return responder(res, 200, { ok: true });

      if (partes[0] !== "pedidos") return responder(res, 404, { erro: "rota-inexistente" });

      if (req.method === "POST" && partes.length === 1) {
        const r = criar(repo, { ...(await corpo(req)), colaborador: usuario }, agora());
        return r.ok ? responder(res, 201, r.valor) : responder(res, 422, r.erro);
      }

      if (req.method === "GET" && partes.length === 1) {
        const situacao = url.searchParams.get("situacao") ?? undefined;
        const colaborador = papel === "colaborador" ? usuario : (url.searchParams.get("colaborador") ?? undefined);
        return responder(res, 200, repo.listar({ colaborador, situacao: situacao as any }));
      }

      if (req.method === "POST" && partes[2] === "aprovar") {
        const r = aprovar(repo, partes[1], usuario, papel, agora());
        return r.ok ? responder(res, 200, r.valor) : responder(res, r.erro.motivo === "nao-encontrado" ? 404 : 409, r.erro);
      }

      if (req.method === "POST" && partes[2] === "recusar") {
        const { motivo } = await corpo(req);
        const r = recusar(repo, partes[1], papel, String(motivo ?? ""));
        return r.ok ? responder(res, 200, r.valor) : responder(res, r.erro.motivo === "nao-encontrado" ? 404 : 409, r.erro);
      }

      return responder(res, 404, { erro: "rota-inexistente" });
    } catch {
      return responder(res, 400, { erro: "pedido-malformado" });
    }
  };
}
