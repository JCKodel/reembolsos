import { createServer } from "node:http";
import { Repositorio } from "./reembolsos/repositorio.ts";
import { rotas } from "./rotas.ts";

export function criarServidor(agora = () => new Date().toISOString()) {
  return createServer(rotas(new Repositorio(), agora));
}

if (import.meta.main) {
  const porta = Number(process.env.PORTA ?? 3000);
  criarServidor().listen(porta, () => console.log(`reembolsos em http://localhost:${porta}`));
}
