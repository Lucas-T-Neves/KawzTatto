import { painelInicial } from "../model/inicioModel.js"

export default function useInicioViewModel({
  agenda,
  projects,
  followUps,
  transactions,
  today,
}) {
  const upcoming = agenda.activities
    .filter((entry) => entry.date && entry.date >= today)
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.start || "").localeCompare(b.start || ""),
    )
  const { alerts } = painelInicial({
    Projetos: projects.projects,
    Agenda: agenda.activities,
    Financeiro: transactions,
    Acompanhamentos: followUps.entries,
  })
  const alertSources = [followUps, agenda, projects]
  const alertError = alertSources.find(
    (source) => source.listState === "error" && source.loadError,
  )?.loadError
  const alertsLoading = alertSources.some(
    (source) => source.listState === "loading",
  )

  return { upcoming, alerts, alertError, alertsLoading }
}
