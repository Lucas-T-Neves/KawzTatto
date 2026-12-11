import { apiMode } from "../../../shared/model/http.js"
import { cssClass } from "../../../styles/classes.js"
import { Button } from "../../../ui/index.jsx"
import Panel from "../../../ui/Panel.jsx"
import { statusTone } from "../../../styles/status.js"
import { studioDashboard } from "../model/studioDashboard.js"
import SessionReminders from "./SessionReminders.jsx"

export default function HomeView({
  token, agenda, projects, followUps, transactions, today, formatDate, renderAppointments, onInspect,
}) {
  const upcoming = agenda.activities
    .filter((entry) => entry.date && entry.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.start || "").localeCompare(b.start || ""))
  const { alerts } = studioDashboard({
    Projetos: projects.projects,
    Agenda: agenda.activities,
    Financeiro: transactions,
    Acompanhamentos: followUps.entries,
  }, { includeSessionReminders: false })
  const alertSources = [followUps, agenda, projects]
  const alertError = alertSources.find((source) => source.listState === "error" && source.loadError)?.loadError
  const alertsLoading = alertSources.some((source) => source.listState === "loading")

  return (
    <>
      <Panel title="Próximos compromissos">
        {!apiMode ? (
          <p role="status">Compromissos indisponíveis no momento.</p>
        ) : agenda.listState === "error" ? (
          <p role="alert">{agenda.loadError}</p>
        ) : agenda.listState !== "success" ? (
          <p role="status">Carregando agenda…</p>
        ) : (
          renderAppointments(upcoming.slice(0, 5))
        )}
      </Panel>
      <div className={cssClass("section-stack")}>
        <Panel title="Avisos e acompanhamentos">
          <div className={cssClass("home-alerts-content")}>
            {token && <SessionReminders key={token} token={token} formatDate={formatDate} />}
            {alertError ? (
              <p role="alert">{alertError}</p>
            ) : alertsLoading ? (
              <p role="status">Carregando avisos e acompanhamentos…</p>
            ) : alerts.length ? (
              <div className={cssClass("record-list")}>
                {alerts.map((item) => {
                  const state = item.status || item.type || ""
                  const hint = [formatDate(item.date), item.type || item.location || ""].filter(Boolean).join(" · ")
                  return (
                    <Button
                      key={item.id}
                      variant="subtle"
                      className={cssClass("record-button")}
                      onClick={() => onInspect({ ...item, collection: item.collection || "Acompanhamentos" })}
                    >
                      <span className={cssClass("record-content")}>
                        <span className={cssClass("record-main")}>
                          <strong>{item.name || "Registro"}</strong>
                          {hint && <small>{hint}</small>}
                        </span>
                        {state && <span className={cssClass(`tag ${statusTone(state)}`)}>{state}</span>}
                      </span>
                    </Button>
                  )
                })}
              </div>
            ) : (
              <div className={cssClass("empty")}><strong>Nenhum outro aviso pendente.</strong></div>
            )}
          </div>
        </Panel>
      </div>
    </>
  )
}
