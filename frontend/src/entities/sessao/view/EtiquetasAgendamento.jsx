import { cssClass } from "@/shared/styles/classes.js"
import { statusTone } from "@/shared/styles/status.js"
import styles from "./EtiquetasAgendamento.module.css"

export default function EtiquetasAgendamento({ kind, status }) {
  const type = kind === "Tarefa" || kind === "Evento" ? kind : ""
  if (!type && !status) return null
  return (
    <span className={styles.badges}>
      {type && (
        <span
          className={`${cssClass("tag")} ${
            type === "Tarefa" ? styles.task : styles.event
          }`}
          data-appointment-kind={type}
        >
          {type}
        </span>
      )}
      {status && (
        <span className={cssClass(`tag ${statusTone(status)}`)}>{status}</span>
      )}
    </span>
  )
}
