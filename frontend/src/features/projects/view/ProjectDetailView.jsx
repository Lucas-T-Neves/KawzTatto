import { useState } from "react"
import { FolderOpen, Pencil, Plus, Trash2 } from "lucide-react"
import { cssClass } from "../../../styles/classes.js"
import { Button, IconButton } from "../../../ui/index.jsx"
import Panel from "../../../ui/Panel.jsx"
import ProjectAnamneses from "../../anamneses/view/ProjectAnamneses.jsx"
import ProjectReferences from "./ProjectReferences.jsx"

const tabs = {
  Dados: { keys: ["name", "status", "clientId"], editLabel: "Editar dados", section: "Dados gerais" },
  Características: {
    keys: ["style", "size", "body", "complexity", "colors", "description"],
    editLabel: "Editar características",
    section: "Características",
  },
  Acompanhamento: { keys: ["pre", "post"], editLabel: "Editar acompanhamento", section: "Acompanhamento" },
}

const panels = [
  { collection: "Agenda", title: "Sessões", className: "project-sessions", action: "Cadastrar sessão" },
  { collection: "Orçamentos", title: "Orçamentos", className: "project-budget", action: "Adicionar orçamento" },
  { collection: "Financeiro", title: "Financeiro", className: "project-finance", action: "Novo lançamento" },
]

export default function ProjectDetailView({
  project, token, professional, fields, statusText, clientName, folderHref, sections,
  saving, onEdit, onDelete, onAdd, onFeedback,
}) {
  const [tab, setTab] = useState("Dados")
  const current = tabs[tab]
  const labels = new Map(fields)
  const values = { ...project, status: statusText, clientId: clientName }

  return (
    <div className={cssClass("lower-grid")}>
      <Panel
        className="project-information project-info-card"
        title="Dados Gerais"
        action={
          <div className={cssClass("action-row detail-tabs project-card-actions")}>
            {Object.keys(tabs).map((label) => (
              <Button key={label} size="small" variant={tab === label ? "primary" : "neutral"} onClick={() => setTab(label)}>
                {label}
              </Button>
            ))}
            <IconButton
              size="small"
              className={cssClass("client-icon-button client-edit-button")}
              variant="neutral"
              aria-label={current.editLabel}
              icon={<Pencil className={cssClass("control-icon")} />}
              onClick={() => onEdit(current.section)}
            />
            <IconButton
              size="small"
              className={cssClass("client-icon-button client-delete-button")}
              variant="neutral"
              aria-label="Excluir projeto"
              title="Excluir projeto"
              icon={<Trash2 className={cssClass("control-icon")} />}
              disabled={saving}
              onClick={onDelete}
            />
          </div>
        }
      >
        <div className={cssClass("grid grid-cols-1 md:grid-cols-[224px_minmax(0,1fr)] xl:grid-cols-[248px_minmax(0,1fr)] gap-3 sm:gap-6 items-stretch min-h-0 min-[1025px]:flex-1 min-[1025px]:grid-rows-[minmax(0,1fr)]")}>
          <ProjectReferences key={project.id} projectId={project.id} projectName={project.name} token={token} />
          <div className={cssClass("order-1 md:order-2 flex flex-col gap-4 min-h-0 min-w-0 rounded-xl border border-[#F0DCC9]/20 bg-[#1F1E1B]/80 p-3 shadow-[0_8px_24px_rgba(0,0,0,0.25)] md:border-0 md:bg-transparent md:p-0 md:shadow-none")}>
            <dl className={cssClass(tab === "Acompanhamento"
              ? "m-0 grid grid-cols-1 gap-4"
              : "m-0 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4")}>
              {current.keys.map((key) => (
                <div key={key} className={cssClass(tab === "Características" && key === "description" ? "sm:col-span-2" : "")}>
                  <dt className={cssClass("text-xs text-[#F0DCC9]/70 mb-1")}>{labels.get(key)}</dt>
                  <dd className={cssClass("text-sm font-semibold text-[#F0DCC9]")}>
                    {key === "status" ? statusText : values[key] || "Não informado"}
                  </dd>
                </div>
              ))}
            </dl>
            {tab === "Dados" && (
              <div className={cssClass("self-stretch sm:self-start")}>
                <Button
                  {...(folderHref
                    ? { as: "a", href: folderHref, target: "_blank", rel: "noopener noreferrer" }
                    : { onClick: () => onFeedback("Projeto sem pasta cadastrada.") })}
                  size="small"
                  variant="neutral"
                  className={cssClass("project-folder-button w-full justify-center sm:w-auto")}
                  iconStart={<FolderOpen className={cssClass("control-icon")} />}
                >
                  Abrir pasta do projeto
                </Button>
              </div>
            )}
          </div>
        </div>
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
      <ProjectAnamneses key={`${token}:${project.id}`} projectId={project.id} clientId={project.clientId} token={token} professional={professional} />
    </div>
  )
}
