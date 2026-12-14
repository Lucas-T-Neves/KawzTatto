import styles from "./InicioView.module.css"
import { apiMode } from "@/shared/api/clienteHttp.js"
import { cssClass } from "@/shared/styles/classes.js"
import { Botao } from "@/shared/ui/controles/index.jsx"
import Painel from "@/shared/ui/painel/Painel.jsx"
import { statusTone } from "@/shared/styles/status.js"
import useInicioViewModel from "../viewmodel/useInicioViewModel.js"
import { LembretesSessoesView } from "@/widgets/lembretes-sessoes/index.js"

export default function InicioView({
  token,
  agenda,
  projects,
  followUps,
  transactions,
  today,
  formatDate,
  renderAppointments,
  onInspect,
}) {
  const { upcoming, alerts, alertError, alertsLoading } = useInicioViewModel({
    agenda,
    projects,
    followUps,
    transactions,
    today,
  })
  return (
    <>
      <Painel title="Próximos compromissos">
        {!apiMode ? (
          <p role="status">Compromissos indisponíveis no momento.</p>
        ) : agenda.listState === "error" ? (
          <p role="alert">{agenda.loadError}</p>
        ) : agenda.listState !== "success" ? (
          <p role="status">Carregando agenda…</p>
        ) : (
          renderAppointments(upcoming.slice(0, 5))
        )}
      </Painel>
      <div className={cssClass("section-stack")}>
        <Painel title="Avisos e acompanhamentos">
          <div className={styles.alertas}>
            {token && (
              <LembretesSessoesView
                key={token}
                token={token}
                formatDate={formatDate}
              />
            )}
            {alertError ? (
              <p role="alert">{alertError}</p>
            ) : alertsLoading ? (
              <p role="status">Carregando avisos e acompanhamentos…</p>
            ) : alerts.length ? (
              <div className={cssClass("record-list")}>
                {alerts.map((item) => {
                  const state = item.status || item.type || ""
                  const hint = [
                    formatDate(item.date),
                    item.type || item.location || "",
                  ]
                    .filter(Boolean)
                    .join(" · ")
                  return (
                    <Botao
                      key={item.id}
                      variant="subtle"
                      className={cssClass("record-button " + styles.registro)}
                      onClick={() =>
                        onInspect({
                          ...item,
                          collection: item.collection || "Acompanhamentos",
                        })
                      }
                    >
                      <span className={cssClass("record-content")}>
                        <span className={cssClass("record-main")}>
                          <strong>{item.name || "Registro"}</strong>
                          {hint && <small>{hint}</small>}
                        </span>
                        {state && (
                          <span
                            className={cssClass(`tag ${statusTone(state)}`)}
                          >
                            {state}
                          </span>
                        )}
                      </span>
                    </Botao>
                  )
                })}
              </div>
            ) : (
              <div className={cssClass("empty")}>
                <strong>Nenhum outro aviso pendente.</strong>
              </div>
            )}
          </div>
        </Painel>
      </div>
    </>
  )
}
