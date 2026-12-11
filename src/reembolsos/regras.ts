import type { Categoria, NovoPedido } from "./tipos.ts";

const CATEGORIAS: Categoria[] = ["alimentacao", "transporte", "hospedagem", "quilometragem"];
const LIMITE_UMA_APROVACAO = 50_000;
const PRAZO_DIAS = 30;
// origem: proposta v1.1 (tabela PF-07), 12/08/2026; mantido por Marta Ribeiro no e-mail de 18/09/2026
const CENTAVOS_POR_KM_ATE_OUTUBRO_2026 = 120;
// origem: Marta Ribeiro, e-mail de 18/09/2026, item 1 (o valor e a data em que começa)
const CENTAVOS_POR_KM = 135;
const INICIO_DO_KM_ATUAL = "2026-11-01";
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
  if (novo.categoria === "quilometragem") {
    const centavosPorKm = diasEntre(INICIO_DO_KM_ATUAL, novo.dataDespesa) >= 0 ? CENTAVOS_POR_KM : CENTAVOS_POR_KM_ATE_OUTUBRO_2026;
    return arredondar((novo.km ?? 0) * centavosPorKm);
  }
  return novo.valor ?? 0;
}

/** Para o centavo mais próximo. O toFixed descarta a imprecisão da multiplicação (um 0,5 que vira 0,4999…). */
function arredondar(centavos: number): number {
  return Math.round(Number(centavos.toFixed(6)));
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
