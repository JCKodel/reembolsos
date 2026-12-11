export function emReais(centavos: number): string {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function paraCentavos(texto: string): number {
  const limpo = texto.replace(/[^\d,]/g, "").replace(",", ".");
  const valor = Math.round(Number(limpo) * 100);
  if (!Number.isFinite(valor)) throw new Error(`valor inválido: ${texto}`);
  return valor;
}
