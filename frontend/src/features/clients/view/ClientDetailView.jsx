import { useState } from "react"
import { FolderOpen, Pencil, Plus, Trash2 } from "lucide-react"
import { cssClass } from "../../../styles/classes.js"
import { Button, IconButton } from "../../../ui/index.jsx"
import Panel from "../../../ui/Panel.jsx"
import ConversationButton from "./ConversationButton.jsx"

const personalFields = ["name", "phone", "instagram", "status", "channel"]
const preferenceFields = ["music", "food", "style", "habits", "notes"]

const panels = [
  { collection: "Agenda", title: "Próximas sessões", className: "client-sessions", action: "Cadastrar sessão" },
  { collection: "Projetos", title: "Projetos", className: "client-projects", action: "Cadastrar projeto" },
  { collection: "Acompanhamentos", title: "Acompanhamentos", className: "client-followups", action: "Cadastrar acompanhamento" },
  { collection: "Financeiro", title: "Pagamentos", className: "client-payments", action: "Registrar pagamento" },
]

export default function ClientDetailView({
  client,
  token,
  fields,
  statusText,
  folderHref,
  sections,
  editable,
  saving,
  onEdit,
  onDelete,
  onAdd,
  onFeedback,
}) {
  const [tab, setTab] = useState("Dados")
  const preferences = tab === "Preferências"
  const labels = new Map(fields)

  return (
    <div className={cssClass("lower-grid")}>
      <Panel
        className="client-information client-info-card"
        title="Dados Gerais"
        action={
          <div className={cssClass("action-row detail-tabs")}>
            {["Dados", "Preferências"].map((label) => (
              <Button
                key={label}
                size="small"
                variant={tab === label ? "primary" : "neutral"}
                onClick={() => setTab(label)}
              >
                {label}
              </Button>
            ))}
            <IconButton
              size="small"
              className={cssClass("client-icon-button client-edit-button")}
              variant="neutral"
              aria-label={preferences ? "Editar preferências" : "Editar dados"}
              icon={<Pencil className={cssClass("control-icon")} />}
              disabled={!editable}
              onClick={() => onEdit(preferences ? "Preferências" : "Dados pessoais")}
            />
            <IconButton
              size="small"
              className={cssClass("client-icon-button client-delete-button")}
              variant="neutral"
              aria-label="Excluir cliente"
              title="Excluir cliente"
              icon={<Trash2 className={cssClass("control-icon")} />}
              disabled={!editable || saving}
              onClick={onDelete}
            />
          </div>
        }
      >
        <dl className={cssClass(`detail-grid ${preferences ? "client-preferences-grid" : "client-dados-grid"}`)}>
          {(preferences ? preferenceFields : personalFields).map((key) => (
            <div key={key}>
              <dt>{labels.get(key)}</dt>
              <dd>{key === "status" ? statusText : client[key] || "Não informado"}</dd>
            </div>
          ))}
        </dl>
        {!preferences && (
          <div className={cssClass("action-row client-actions-row")}>
            <Button
              {...(folderHref
                ? { as: "a", href: folderHref, target: "_blank", rel: "noopener noreferrer" }
                : { onClick: () => onFeedback("Cliente sem pasta de referências cadastrada.") })}
              size="small"
              variant="neutral"
              className={cssClass("client-conversation-button")}
              iconStart={<FolderOpen className={cssClass("control-icon")} />}
            >
              Abrir pasta de referências
            </Button>
            <ConversationButton client={client} token={token} onFeedback={onFeedback} />
          </div>
        )}
      </Panel>
      {panels.map(({ collection, title, className, action }) => (
        <Panel
          key={collection}
          className={className}
          title={title}
          action={
            <IconButton
              size="small"
              className={cssClass("client-icon-button")}
              variant="neutral"
              aria-label={action}
              title={action}
              icon={<Plus className={cssClass("control-icon")} />}
              onClick={() => onAdd(collection)}
            />
          }
        >
          {sections[collection]}
        </Panel>
      ))}
    </div>
  )
}
