const number = (value) => Number(value || 0)
const today = () => new Date().toLocaleDateString("en-CA")

export function painelInicial(data) {
  const list = (key) => data[key] || []
  const hasDeposit = (projectId) =>
    list("Financeiro").some(
      (item) =>
        item.projectId === projectId &&
        item.kind !== "Despesa" &&
        item.type === "Sinal" &&
        item.status === "Pago" &&
        number(item.value) > 0,
    )
  const status = (item) => {
    if (item.status === "Cancelado") return item.status
    const sessions = list("Agenda").filter(
      (session) =>
        session.projectId === item.id &&
        session.kind === "Sessão" &&
        session.status !== "Cancelada",
    )
    if (
      sessions.length &&
      sessions.every((session) => session.status === "Realizada")
    )
      return "Finalizado"
    if (sessions.some((session) => session.status === "Realizada"))
      return "Em andamento"
    return item.accepted === "Sim" &&
      hasDeposit(item.id) &&
      item.status === "Rascunho"
      ? "A iniciar"
      : item.status
  }
  const alerts = list("Acompanhamentos")
    .filter((item) => item.status === "Pendente")
    .map((item) => ({ ...item, collection: "Acompanhamentos" }))
  list("Projetos")
    .filter(
      (project) =>
        status(project) === "Rascunho" &&
        project.expires &&
        project.expires >= today() &&
        project.expires <=
          new Date(Date.now() + 7 * 86400000).toLocaleDateString("en-CA"),
    )
    .forEach((project) =>
      alerts.push({
        ...project,
        name: `Orçamento próximo do vencimento: ${project.name}`,
        type: "Orçamento",
        collection: "Projetos",
      }),
    )
  return { alerts }
}
