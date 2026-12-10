import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Bell } from "lucide-react"
import { apiRequest } from "../../../shared/model/http.js"
import { cssClass } from "../../../styles/classes.js"
import { Button } from "../../../ui/index.jsx"
import { orderSessionReminders } from "../model/sessionReminders.js"

const reminderTypes = {
  PRE_TATUAGEM: "Pré-tatuagem",
  POS_TATUAGEM: "Pós-tatuagem",
}

const reminderStyles = {
  urgent: { badge: "status-negative", bell: "session-reminder-bell-urgent" },
  upcoming: { badge: "status-pending", bell: "session-reminder-bell-upcoming" },
  neutral: { badge: "status-neutral", bell: "session-reminder-bell-neutral" },
}

export default function SessionReminders({ token, formatDate }) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    apiRequest("/api/v1/dashboard", { token, signal })
      .then(({ alertas }) => {
        if (!Array.isArray(alertas)) throw new Error("Tente novamente em instantes.")
        if (!signal.aborted) setResult({ reminders: alertas })
      })
      .catch((error) => {
        if (!signal.aborted) setResult({ error: error.message })
      })
    return () => controller.abort()
  }, [token, attempt])

  const retry = () => {
    setResult(null)
    setAttempt((previous) => previous + 1)
  }

  return (
    <section className={cssClass("session-reminders")} aria-label="Lembretes de sessão">
      {!result ? (
        <p role="status">Carregando lembretes de sessão…</p>
      ) : result.error ? (
        <div className={cssClass("session-reminder-error")}>
          <p role="alert">Não foi possível carregar os lembretes. {result.error}</p>
          <Button variant="subtle" onClick={retry}>Tentar novamente</Button>
        </div>
      ) : result.reminders.length === 0 ? (
        <p>Nenhum lembrete de sessão para hoje.</p>
      ) : (
        <ul className={cssClass("session-reminder-list")}>
          {orderSessionReminders(result.reminders).map(({ reminder, tone }) => {
            const styles = reminderStyles[tone]
            return (
              <li key={`${reminder.tipo}-${reminder.sessaoId}`}>
                <Button
                  as={Link}
                  to={`/projetos/${reminder.projetoId}`}
                  variant="subtle"
                  className={cssClass("record-button session-reminder")}
                  data-reminder-tone={tone}
                >
                  <span className={cssClass("record-content")}>
                    <span className={cssClass("record-main")}>
                      <span className={cssClass("session-reminder-heading")}>
                        <strong>{reminder.cliente}</strong>
                        <Bell aria-hidden="true" className={cssClass(`control-icon ${styles.bell}`)} />
                      </span>
                      <small>{reminder.mensagem}</small>
                      <small>Sessão em {formatDate(reminder.data)}</small>
                    </span>
                    <span className={cssClass(`tag ${styles.badge}`)}>
                      {reminderTypes[reminder.tipo] || "Lembrete"}
                    </span>
                  </span>
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
