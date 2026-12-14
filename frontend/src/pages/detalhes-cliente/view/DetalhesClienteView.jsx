import styles from "./DetalhesClienteView.module.css"
import useDetalhesClienteViewModel from "../viewmodel/useDetalhesClienteViewModel.js"
import { FolderOpen, Pencil, Plus, Trash2 } from "lucide-react"
import { cssClass } from "@/shared/styles/classes.js"
import { Botao, BotaoIcone } from "@/shared/ui/controles/index.jsx"
import Painel from "@/shared/ui/painel/Painel.jsx"
import { BotaoConversa } from "@/features/iniciar-conversa/index.js"

export default function DetalhesClienteView({
  client,
  token,
  fields,
  statusText,
  folderHref,
  renderSection,
  editable,
  saving,
  onEdit,
  onDelete,
  onAdd,
  onFeedback,
}) {
  const {
    adicionar,
    tab,
    setTab,
    preferences,
    labels,
    panels,
    personalFields,
    preferenceFields,
  } = useDetalhesClienteViewModel({ onAdd, client, fields })
  return (
    <div className={cssClass("lower-grid " + styles.grade)}>
      <Painel
        className="client-information client-info-card"
        title="Dados Gerais"
        action={
          <div className={cssClass("action-row detail-tabs")}>
            {["Dados", "Preferências"].map((label) => (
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
              aria-label={preferences ? "Editar preferências" : "Editar dados"}
              icon={<Pencil className={cssClass("control-icon")} />}
              disabled={!editable}
              onClick={() =>
                onEdit(preferences ? "Preferências" : "Dados pessoais")
              }
            />
            <BotaoIcone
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
        <dl
          className={cssClass(
            `detail-grid ${
              preferences ? "client-preferences-grid" : "client-dados-grid"
            }`,
          )}
        >
          {(preferences ? preferenceFields : personalFields).map((key) => (
            <div key={key}>
              <dt>{labels.get(key)}</dt>
              <dd>
                {key === "status" ? statusText : client[key] || "Não informado"}
              </dd>
            </div>
          ))}
        </dl>
        {!preferences && (
          <div className={cssClass("action-row client-actions-row")}>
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
                      onFeedback(
                        "Cliente sem pasta de referências cadastrada.",
                      ),
                  })}
              size="small"
              variant="neutral"
              className={cssClass("client-conversation-button")}
              iconStart={<FolderOpen className={cssClass("control-icon")} />}
            >
              Abrir pasta de referências
            </Botao>
            <BotaoConversa
              client={client}
              token={token}
              onFeedback={onFeedback}
            />
          </div>
        )}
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
    </div>
  )
}
