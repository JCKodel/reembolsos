import type { Pedido } from "./tipos.ts";

export class Repositorio {
  #pedidos = new Map<string, Pedido>();
  #proximo = 1;

  novoId(): string {
    return `R-${String(this.#proximo++).padStart(4, "0")}`;
  }

  salvar(pedido: Pedido): Pedido {
    this.#pedidos.set(pedido.id, pedido);
    return pedido;
  }

  buscar(id: string): Pedido | undefined {
    return this.#pedidos.get(id);
  }

  listar(filtro: { colaborador?: string; situacao?: Pedido["situacao"] } = {}): Pedido[] {
    return [...this.#pedidos.values()].filter(
      (p) =>
        (!filtro.colaborador || p.colaborador === filtro.colaborador) &&
        (!filtro.situacao || p.situacao === filtro.situacao),
    );
  }
}
