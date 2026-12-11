export type Categoria = "alimentacao" | "transporte" | "hospedagem" | "quilometragem";

export type Papel = "colaborador" | "gestor" | "financeiro";

export type Situacao = "aguardando" | "aguardando-financeiro" | "aprovado" | "recusado";

export interface Aprovacao {
  por: string;
  papel: Papel;
  em: string;
}

export interface Pedido {
  id: string;
  colaborador: string;
  categoria: Categoria;
  descricao: string;
  /** em centavos */
  valor: number;
  /** quilômetros rodados, só para quilometragem */
  km?: number;
  dataDespesa: string;
  criadoEm: string;
  situacao: Situacao;
  aprovacoes: Aprovacao[];
  motivoRecusa?: string;
}

export interface NovoPedido {
  colaborador: string;
  categoria: Categoria;
  descricao: string;
  valor?: number;
  km?: number;
  dataDespesa: string;
}
