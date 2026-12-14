import { formatarMoeda, numero, formatarData } from "@/shared/lib/formatacao.js"
import { cssClass } from "@/shared/styles/classes.js"
import { Botao } from "@/shared/ui/controles/index.jsx"
import { EtiquetasAgendamento } from "@/entities/sessao/index.js"
import { statusTone } from "@/shared/styles/status.js"
import { status, sessionStatus, statusLabel, projectStatusClass, projectStatusLabel } from "../model/apresentacaoRegistros.js"

export default function LinhasRegistros({
  entries, tipo: key, page, context, effectiveContext, clientStatus, find, navigate, setDetail,
}) {
  const clientEmptyStates = {
    Agenda: "Nenhuma sessão agendada para este cliente.",
    Projetos: "Nenhum projeto cadastrado para este cliente.",
    Acompanhamentos: "Nenhum acompanhamento cadastrado para este cliente.",
    Financeiro: "Nenhum pagamento registrado para este cliente.",
  }
  return entries.length ? (
    <div className={cssClass("record-list")}>
      {entries.map((item) => {
        const state =
          key === "Clientes"
            ? clientStatus(item.id)
            : key === "Projetos"
              ? status(item)
              : key === "Agenda"
                ? sessionStatus(item)
                : item.status || ""
        return (
          <Botao
            variant="subtle"
            className={cssClass(
              `record-button ${key === "Orçamentos" ? "budget-record" : ""} ${
                key === "Clientes" || key === "Projetos"
                  ? "entity-record"
                  : ""
              }`,
            )}
              key={item.id}
              onClick={() =>
                key === "Clientes" || key === "Projetos"
                  ? navigate(key, item.id)
                  : key === "Agenda" &&
                      item.kind === "Sessão" &&
                    item.projectId &&
                    !((page === "Projetos" || page === "Clientes") && context)
                  ? navigate("Projetos", item.projectId)
                  : setDetail({ ...item, collection: key })
             }
          >
            <span className={cssClass("record-content")}>
              {key === "Orçamentos" ? (
                <>
                  <span className={cssClass("budget-date")}>
                    {formatarData(item.date)}
                  </span>
                  <strong className={cssClass("budget-name")}>
                    {item.name}
                  </strong>
                  <span className={cssClass("budget-value")}>
                    {formatarMoeda(numero(item.total))}
                  </span>
                </>
              ) : (
                <>
                  <span className={cssClass("record-main")}>
                    <strong>
                      {key === "Projetos" && page === "Projetos"
                        ? find("Clientes", item.clientId)?.name ||
                          "Cliente não informado"
                        : item.name}
                    </strong>
                    {key === "Projetos" && (
                      <small>
                        {page === "Projetos"
                          ? item.name
                          : find("Clientes", item.clientId)?.name ||
                            "Cliente não informado"}
                      </small>
                    )}
                    {key !== "Clientes" && key !== "Projetos" && (
                      <small>
                        {`${formatarData(item.date)} ${item.start || ""} · ${item.location || item.type || ""}`}
                      </small>
                    )}
                  </span>
                </>
              )}
              {key !== "Orçamentos" &&
                (key === "Agenda" ? (
                  <EtiquetasAgendamento kind={item.kind} status={state} />
                ) : (
                  <span
                    className={cssClass(
                      `tag ${statusTone(state)} ${key === "Projetos" ? `tag-project-status ${projectStatusClass(state)}` : ""}`,
                    )}
                  >
                    {key === "Financeiro"
                      ? `${formatarMoeda(numero(item.value))} · ${state}`
                      : key === "Projetos"
                        ? projectStatusLabel(state)
                        : key === "Clientes"
                        ? statusLabel(state)
                        : state}
                  </span>
                ))}
            </span>
          </Botao>
        )
      })}
    </div>
  ) : (
    <div className={cssClass("empty")}>
      <strong>
        {page === "Clientes" && effectiveContext
          ? clientEmptyStates[key] || "Nenhum registro por aqui."
          : "Nenhum registro por aqui."}
      </strong>
      <p>Use o botão de adicionar deste bloco para iniciar.</p>
    </div>
  )
}
