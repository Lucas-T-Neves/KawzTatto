export const personalFields = [
  "name",
  "phone",
  "instagram",
  "status",
  "channel",
]
export const preferenceFields = ["music", "food", "style", "habits", "notes"]

export const panels = [
  {
    collection: "Agenda",
    title: "Próximas sessões",
    className: "client-sessions",
    action: "Cadastrar sessão",
  },
  {
    collection: "Projetos",
    title: "Projetos",
    className: "client-projects",
    action: "Cadastrar projeto",
  },
  {
    collection: "Acompanhamentos",
    title: "Acompanhamentos",
    className: "client-followups",
    action: "Cadastrar acompanhamento",
  },
  {
    collection: "Financeiro",
    title: "Pagamentos",
    className: "client-payments",
    action: "Registrar pagamento",
  },
]

export function valoresVinculados(cliente, tipo) {
  const vinculo = { clientId: cliente.id }
  return tipo === "Agenda" ? { ...vinculo, kind: "Sessão" } : vinculo
}
