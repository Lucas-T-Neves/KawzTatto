export function registrosRelacionados(page, list, find, hoje) {
  return (key, entry) => {
    const registros = list(key).filter((item) =>
      page === "Clientes"
        ? item.clientId === entry.id ||
          (item.projectId && find("Projetos", item.projectId)?.clientId === entry.id)
        : item.projectId === entry.id,
    )
    if (key === "Agenda") {
      return registros
        .filter((item) => item.kind === "Sessão" && (
          page !== "Clientes" || (item.date >= hoje && item.status !== "Cancelada")
        ))
        .sort((a, b) => a.date.localeCompare(b.date))
    }
    if (page === "Clientes" && key === "Financeiro") {
      return registros.filter((item) => item.kind !== "Despesa")
    }
    return registros
  }
}
