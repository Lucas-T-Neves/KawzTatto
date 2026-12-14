import styles from "./DetalhesProjetoView.module.css"
import useDetalhesProjetoViewModel from "../viewmodel/useDetalhesProjetoViewModel.js"
import { FolderOpen, Pencil, Plus, Trash2 } from "lucide-react"
import { cssClass } from "@/shared/styles/classes.js"
import { Botao, BotaoIcone } from "@/shared/ui/controles/index.jsx"
import Painel from "@/shared/ui/painel/Painel.jsx"
import { AnamnesesProjetoView } from "@/features/preencher-anamnese/index.js"
import { ReferenciasProjetoView } from "@/features/adicionar-referencia/index.js"

export default function DetalhesProjetoView({
  project,
  token,
  professional,
  fields,
  statusText,
  clientName,
  folderHref,
  renderSection,
  saving,
  onEdit,
  onDelete,
  onAdd,
  onFeedback,
}) {
  const { adicionar, tab, setTab, current, labels, values, tabs, panels } =
    useDetalhesProjetoViewModel({
      onAdd,
      fields,
      project,
      statusText,
      clientName,
    })
  return (
    <div className={cssClass("lower-grid " + styles.grade)}>
      <Painel
        className="project-information project-info-card"
        title="Dados Gerais"
        action={
          <div
            className={cssClass("action-row detail-tabs project-card-actions")}
          >
            {Object.keys(tabs).map((label) => (
              <Botao
                key={label}
                size="small"
                variant={tab === label ? "primary" : "neutral"}
                onClick={() => setTab(label)}
              >
                {label}
              </Botao>
            ))}
            <BotaoIcone
              size="small"
              className={cssClass("client-icon-button client-edit-button")}
              variant="neutral"
              aria-label={current.editLabel}
              icon={<Pencil className={cssClass("control-icon")} />}
              onClick={() => onEdit(current.section)}
            />
            <BotaoIcone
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
        <div
          className={cssClass(
            "grid grid-cols-1 md:grid-cols-[224px_minmax(0,1fr)] xl:grid-cols-[248px_minmax(0,1fr)] gap-3 sm:gap-6 items-stretch min-h-0 min-[1025px]:flex-1 min-[1025px]:grid-rows-[minmax(0,1fr)]",
          )}
        >
          <ReferenciasProjetoView
            key={project.id}
            projectId={project.id}
            projectName={project.name}
            token={token}
          />
          <div
            className={cssClass(
              "order-1 md:order-2 flex flex-col gap-4 min-h-0 min-w-0 rounded-xl border border-[#F0DCC9]/20 bg-[#1F1E1B]/80 p-3 shadow-[0_8px_24px_rgba(0,0,0,0.25)] md:border-0 md:bg-transparent md:p-0 md:shadow-none",
            )}
          >
            <dl
              className={cssClass(
                tab === "Acompanhamento"
                  ? "m-0 grid grid-cols-1 gap-4"
                  : "m-0 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4",
              )}
            >
              {current.keys.map((key) => (
                <div
                  key={key}
                  className={cssClass(
                    tab === "Características" && key === "description"
                      ? "sm:col-span-2"
                      : "",
                  )}
                >
                  <dt className={cssClass("text-xs text-[#F0DCC9]/70 mb-1")}>
                    {labels.get(key)}
                  </dt>
                  <dd
                    className={cssClass("text-sm font-semibold text-[#F0DCC9]")}
                  >
                    {key === "status"
                      ? statusText
                      : values[key] || "Não informado"}
                  </dd>
                </div>
              ))}
            </dl>
            {tab === "Dados" && (
              <div className={cssClass("self-stretch sm:self-start")}>
                <Botao
                  {...(folderHref
                    ? {
                        as: "a",
                        href: folderHref,
                        target: "_blank",
                        rel: "noopener noreferrer",
                      }
                    : {
                        onClick: () =>
                          onFeedback("Projeto sem pasta cadastrada."),
                      })}
                  size="small"
                  variant="neutral"
                  className={cssClass(
                    "project-folder-button w-full justify-center sm:w-auto",
                  )}
                  iconStart={
                    <FolderOpen className={cssClass("control-icon")} />
                  }
                >
                  Abrir pasta do projeto
                </Botao>
              </div>
            )}
          </div>
        </div>
      </Painel>
      {panels.map(({ collection, title, className, action }) => (
        <Painel
          key={collection}
          className={className}
          title={title}
          action={
            <BotaoIcone
              size="small"
              className={cssClass("client-icon-button")}
              variant="neutral"
              aria-label={action}
              title={action}
              icon={<Plus className={cssClass("control-icon")} />}
              onClick={() => adicionar(collection)}
            />
          }
        >
          {renderSection(collection)}
        </Painel>
      ))}
      <AnamnesesProjetoView
        key={`${token}:${project.id}`}
        projectId={project.id}
        clientId={project.clientId}
        token={token}
        professional={professional}
      />
    </div>
  )
}
