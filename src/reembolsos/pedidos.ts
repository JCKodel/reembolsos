import { precisaDoFinanceiro, type Recusa, validar, valorDoPedido } from "./regras.ts";
import type { Repositorio } from "./repositorio.ts";
import type { NovoPedido, Papel, Pedido } from "./tipos.ts";

export type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: Recusa | { motivo: string } };

export function criar(repo: Repositorio, novo: NovoPedido, agora: string): Resultado<Pedido> {
  const recusa = validar(novo, agora);
  if (recusa) return { ok: false, erro: recusa };
  const pedido: Pedido = {
    id: repo.novoId(),
    colaborador: novo.colaborador,
    categoria: novo.categoria,
    descricao: novo.descricao,
    valor: valorDoPedido(novo),
    km: novo.km,
    dataDespesa: novo.dataDespesa,
    criadoEm: agora,
    situacao: "aguardando",
    aprovacoes: [],
  };
  return { ok: true, valor: repo.salvar(pedido) };
}

export function aprovar(repo: Repositorio, id: string, por: string, papel: Papel, agora: string): Resultado<Pedido> {
  const pedido = repo.buscar(id);
  if (!pedido) return { ok: false, erro: { motivo: "nao-encontrado" } };
  if (pedido.colaborador === por) return { ok: false, erro: { motivo: "auto-aprovacao" } };

  if (pedido.situacao === "aguardando") {
    if (papel === "colaborador") return { ok: false, erro: { motivo: "sem-permissao" } };
    pedido.aprovacoes.push({ por, papel, em: agora });
    pedido.situacao = precisaDoFinanceiro(pedido.valor) && papel !== "financeiro" ? "aguardando-financeiro" : "aprovado";
    return { ok: true, valor: repo.salvar(pedido) };
  }

  if (pedido.situacao === "aguardando-financeiro") {
    if (papel !== "financeiro") return { ok: false, erro: { motivo: "sem-permissao" } };
    if (pedido.aprovacoes.some((a) => a.por === por)) return { ok: false, erro: { motivo: "mesmo-aprovador" } };
    pedido.aprovacoes.push({ por, papel, em: agora });
    pedido.situacao = "aprovado";
    return { ok: true, valor: repo.salvar(pedido) };
  }

  return { ok: false, erro: { motivo: "ja-decidido" } };
}

export function recusar(repo: Repositorio, id: string, papel: Papel, motivo: string): Resultado<Pedido> {
  const pedido = repo.buscar(id);
  if (!pedido) return { ok: false, erro: { motivo: "nao-encontrado" } };
  if (papel === "colaborador") return { ok: false, erro: { motivo: "sem-permissao" } };
  if (pedido.situacao === "aprovado" || pedido.situacao === "recusado") return { ok: false, erro: { motivo: "ja-decidido" } };
  pedido.situacao = "recusado";
  pedido.motivoRecusa = motivo;
  return { ok: true, valor: repo.salvar(pedido) };
}
