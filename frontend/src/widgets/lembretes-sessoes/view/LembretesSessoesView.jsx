import useLembretesViewModel from "../viewmodel/useLembretesViewModel.js"
import { Link } from "react-router-dom"
import { Bell } from "lucide-react"
import { classesDoModulo } from "@/shared/styles/classes.js"
import estilosLocais from "./LembretesSessoesView.module.css"
import { Botao } from "@/shared/ui/controles/index.jsx"
import { ordenarLembretes } from "../model/ordenarLembretes.js"

const { cssClass } = classesDoModulo(estilosLocais)

const reminderTypes = {
  PRE_TATUAGEM: "Pré-tatuagem",
  POS_TATUAGEM: "Pós-tatuagem",
}

const reminderStyles = {
  urgent: { badge: "status-negative", bell: "session-reminder-bell-urgent" },
  upcoming: { badge: "status-pending", bell: "session-reminder-bell-upcoming" },
  neutral: { badge: "status-neutral", bell: "session-reminder-bell-neutral" },
}

export default function LembretesSessoesView({ token, formatDate }) {
  const { result, retry } = useLembretesViewModel(token)
  return (
    <section className={cssClass("session-reminders")} aria-label="Lembretes de sessão">
      {!result ? (
        <p role="status">Carregando lembretes de sessão…</p>
      ) : result.error ? (
        <div className={cssClass("session-reminder-error")}>
          <p role="alert">Não foi possível carregar os lembretes. {result.error}</p>
          <Botao variant="subtle" onClick={retry}>Tentar novamente</Botao>
        </div>
      ) : result.reminders.length === 0 ? (
        <p>Nenhum lembrete de sessão para hoje.</p>
      ) : (
        <ul className={cssClass("session-reminder-list")}>
          {ordenarLembretes(result.reminders).map(({ reminder, tone }) => {
            const styles = reminderStyles[tone]
            return (
              <li key={`${reminder.tipo}-${reminder.sessaoId}`}>
                <Botao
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
                </Botao>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
