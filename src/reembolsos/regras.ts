import type { Categoria, NovoPedido } from "./tipos.ts";

const CATEGORIAS: Categoria[] = ["alimentacao", "transporte", "hospedagem", "quilometragem"];
const LIMITE_UMA_APROVACAO = 50_000;
const PRAZO_DIAS = 30;
const CENTAVOS_POR_KM = 120;
const TETO_ALIMENTACAO_DIA = 9_000;

export type Recusa =
  | { motivo: "categoria-invalida" }
  | { motivo: "valor-invalido" }
  | { motivo: "fora-do-prazo"; dias: number }
  | { motivo: "acima-do-teto"; teto: number }
  | { motivo: "data-futura" };

export function diasEntre(de: string, ate: string): number {
  const ms = Date.parse(ate.slice(0, 10)) - Date.parse(de.slice(0, 10));
  return Math.round(ms / 86_400_000);
}

export function valorDoPedido(novo: NovoPedido): number {
  if (novo.categoria === "quilometragem") return (novo.km ?? 0) * CENTAVOS_POR_KM;
  return novo.valor ?? 0;
}

export function validar(novo: NovoPedido, hoje: string): Recusa | null {
  if (!CATEGORIAS.includes(novo.categoria)) return { motivo: "categoria-invalida" };
  const valor = valorDoPedido(novo);
  if (!Number.isInteger(valor) || valor <= 0) return { motivo: "valor-invalido" };
  const dias = diasEntre(novo.dataDespesa, hoje);
  if (dias < 0) return { motivo: "data-futura" };
  if (dias > PRAZO_DIAS) return { motivo: "fora-do-prazo", dias };
  if (novo.categoria === "alimentacao" && valor > TETO_ALIMENTACAO_DIA) {
    return { motivo: "acima-do-teto", teto: TETO_ALIMENTACAO_DIA };
  }
  return null;
}

export function precisaDoFinanceiro(valor: number): boolean {
  return valor > LIMITE_UMA_APROVACAO;
}
