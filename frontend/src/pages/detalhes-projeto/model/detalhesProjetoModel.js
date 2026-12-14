export const tabs = {
  Dados: {
    keys: ["name", "status", "clientId"],
    editLabel: "Editar dados",
    section: "Dados gerais",
  },
  Características: {
    keys: ["style", "size", "body", "complexity", "colors", "description"],
    editLabel: "Editar características",
    section: "Características",
  },
  Acompanhamento: {
    keys: ["pre", "post"],
    editLabel: "Editar acompanhamento",
    section: "Acompanhamento",
  },
}

export const panels = [
  {
    collection: "Agenda",
    title: "Sessões",
    className: "project-sessions",
    action: "Cadastrar sessão",
  },
  {
    collection: "Orçamentos",
    title: "Orçamentos",
    className: "project-budget",
    action: "Adicionar orçamento",
  },
  {
    collection: "Financeiro",
    title: "Financeiro",
    className: "project-finance",
    action: "Novo lançamento",
  },
]

export function valoresVinculados(projeto, tipo) {
  const vinculo = { projectId: projeto.id, clientId: projeto.clientId }
  if (tipo === "Agenda") return { ...vinculo, kind: "Sessão" }
  if (tipo === "Orçamentos") {
    return {
      ...vinculo,
      name: "Orçamento " + projeto.name,
      deposit: "0",
      estimate: projeto.estimate || "1",
      expires: projeto.expires || "",
    }
  }
  return vinculo
}
