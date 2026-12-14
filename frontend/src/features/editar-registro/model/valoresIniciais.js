import { hoje } from "@/shared/lib/formatacao.js"

export function valoresIniciais(tipo, padroes, paginaClientes) {
  const situacao = {
    Clientes: paginaClientes ? "" : "A confirmar",
    Financeiro: "Pago",
    Projetos: "A iniciar",
    Orçamentos: "Rascunho",
    Acompanhamentos: "Pendente",
  }
  return {
    id: "",
    name: "",
    status: situacao[tipo] ?? "A confirmar",
    kind: tipo === "Financeiro" ? "Receita" : "Sessão",
    type: tipo === "Acompanhamentos" ? "Orçamento" : tipo === "Financeiro" ? "Sinal" : "Tatuagem",
    location: "Mauá",
    channel: "",
    method: "Pix",
    pre: "Sim",
    post: "Sim",
    accepted: "Não",
    changes: "5",
    ...padroes,
    date: padroes.date || hoje(),
  }
}
