import { ArrowLeft } from "lucide-react"
import { AcoesPaginaFinanceiro } from "@/pages/financeiro/index.js"
import { Botao, BotaoIcone } from "@/shared/ui/controles/index.jsx"
import { cssClass } from "@/shared/styles/classes.js"
import { statusTone } from "@/shared/styles/status.js"
import {
  status,
  statusLabel,
  projectStatusClass,
  projectStatusLabel,
} from "../model/apresentacaoRegistros.js"

export default function Cabecalho({
  page,
  profile,
  effectiveContext,
  context,
  navigate,
  clientStatus,
  find,
  period,
  setPeriod,
  open,
}) {
  return (
    <div className={cssClass("page-header")}>
      <div
        className={cssClass(effectiveContext ? "client-heading" : undefined)}
      >
        {effectiveContext && (
          <BotaoIcone
            size="small"
            variant="neutral"
            aria-label={`Voltar para ${page.toLowerCase()}`}
            icon={<ArrowLeft className={cssClass("control-icon")} />}
            onClick={() => navigate(page)}
          />
        )}
        <div
          className={cssClass(
            effectiveContext && page === "Projetos"
              ? "project-heading-details"
              : undefined,
          )}
        >
          <div role="heading" aria-level={1} className={cssClass("page-title")}>
            {effectiveContext?.name ||
              (page === "Início"
                ? `Olá, ${(profile.name || "").trim().split(/\s+/)[0] || "usuário"}!`
                : page)}
          </div>
          {effectiveContext && (
            <span
              className={cssClass(
                `tag ${statusTone(page === "Projetos" ? status(effectiveContext) : clientStatus(effectiveContext.id))} ${
                  page === "Projetos"
                    ? `tag-project-status ${projectStatusClass(status(effectiveContext))}`
                    : ""
                }`,
              )}
            >
              {page === "Projetos"
                ? projectStatusLabel(status(effectiveContext))
                : statusLabel(clientStatus(effectiveContext.id))}
            </span>
          )}
          {effectiveContext && page === "Projetos" && (
            <span className={cssClass("project-client-name")}>
              {find("Clientes", effectiveContext.clientId)?.name ||
                "Cliente não informado"}
            </span>
          )}
        </div>
      </div>
      <div className={cssClass("action-row")}>
        {page === "Início" && !effectiveContext && (
          <Botao variant="subtle" onClick={() => navigate("Agenda")}>
            Ver agenda
          </Botao>
        )}
        {page === "Financeiro" && (
          <AcoesPaginaFinanceiro
            period={period}
            onPeriodChange={setPeriod}
            onCreate={(kind) => open("Financeiro", undefined, { kind })}
          />
        )}
        {!context && ["Clientes", "Projetos"].includes(page) && (
          <Botao onClick={() => open(page)}>
            {page === "Clientes" ? "+ Novo cliente" : "+ Novo projeto"}
          </Botao>
        )}
      </div>
    </div>
  )
}
