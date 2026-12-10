import { apiMode } from "../shared/model/http.js"
import useApiClientsViewModel from "../features/clients/viewmodel/useApiClientsViewModel.js"
import useApiProjectsViewModel from "../features/projects/viewmodel/useApiProjectsViewModel.js"
import useApiAgendaViewModel from "../features/agenda/viewmodel/useApiAgendaViewModel.js"
import useApiBudgetsViewModel from "../features/budgets/viewmodel/useApiBudgetsViewModel.js"
import useApiFinanceViewModel from "../features/finance/viewmodel/useApiFinanceViewModel.js"
import useApiFollowUpsViewModel from "../features/followups/viewmodel/useApiFollowUpsViewModel.js"
import useApiContractsViewModel from "../features/contracts/viewmodel/useApiContractsViewModel.js"
import { cssClass } from "../styles/classes.js"
import { statusTone } from "../styles/status.js"
import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate, useParams } from "react-router-dom"
import {
  Button,
  Modal,
  IconButton,
} from "../ui/index.jsx"
import Panel from "../ui/Panel.jsx"
import AppointmentBadges from "../ui/AppointmentBadges.jsx"
import AgendaView from "../features/agenda/view/AgendaView.jsx"
import ProjectDetailView from "../features/projects/view/ProjectDetailView.jsx"
import {
  ArrowLeft,
  Plus,
} from "lucide-react"
import FinanceView, { FinanceViewActions } from "../features/finance/view/FinanceView.jsx"
import ClientDetailView from "../features/clients/view/ClientDetailView.jsx"
import {
  getFormSteps,
  stepForSection,
  validateForm,
  validateFormStep,
} from "../features/studio/model/formConfiguration.js"
import HomeView from "../features/studio/view/HomeView.jsx"
import WorkspaceLayout from "../components/WorkspaceLayout.jsx"
import RecordsListView from "./RecordsListView.jsx"
import { paths } from "../routes.js"
import StudioEditorDialog from "../features/studio/view/StudioEditorDialog.jsx"
import { fields, projectStatuses } from "../features/studio/model/editorFields.js"

const today = () => new Date().toLocaleDateString("en-CA")
const money = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
const number = (value) => Number(value || 0)
const dateLabel = (value) =>
  value ? new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR") : "—"
export default function Workspace({ onExit, profile, page }) {
  const routerNavigate = useNavigate()
  const routeLocation = useLocation()
  const { id: selected = "" } = useParams()
  const apiClientPage = page === "Clientes"
  const apiProjectPage = page === "Projetos"
  const apiClients = useApiClientsViewModel(profile.token, true, apiClientPage ? selected : "")
  const apiProjects = useApiProjectsViewModel(profile.token, profile, true, apiProjectPage ? selected : "")
  const apiAgenda = useApiAgendaViewModel(profile, apiMode)
  const apiBudgets = useApiBudgetsViewModel(profile.token, true, "")
  const apiFinance = useApiFinanceViewModel(profile.token, true)
  const apiFollowUps = useApiFollowUpsViewModel(profile.token, true)
  const contractProject = apiProjectPage ? selected : ""
  const contractClient = apiProjectPage ? apiProjects.project?.clientId : ""
  const activeApiViewModel = apiClientPage
    ? apiClients
    : apiProjects
  const [period, setPeriod] = useState(today().slice(0, 7))
  const [focus, setFocus] = useState(today())
  const [editor, setEditor] = useState("")
  const apiContracts = useApiContractsViewModel(profile.token, contractProject, contractClient, editor === "Contratos")
  const [form, setForm] = useState({ id: "", name: "" })
  const [projectImageFile, setProjectImageFile] = useState(null)
  const [stepIndex, setStepIndex] = useState(0)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState("")
  const [notice, setNotice] = useState(routeLocation.state?.notice || "")
  const [dismissedImageNotice, setDismissedImageNotice] = useState(null)
  const imageUploadError = dismissedImageNotice !== routeLocation.key
    ? routeLocation.state?.imageUploadError
    : ""
  const [detail, setDetail] = useState(null)
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(""), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])
  const list = (key) => {
    if (key === "Clientes") return apiClients.clients
    if (key === "Projetos" && apiProjectPage) return apiProjects.projects
    if (key === "Projetos") return apiProjects.projects
    if (key === "Agenda") return apiAgenda.activities
    if (key === "Orçamentos") return apiBudgets.budgets
    if (key === "Financeiro") return apiFinance.entries
    if (key === "Acompanhamentos") return apiFollowUps.entries
    if (key === "Contratos") return apiContracts.entries
    return []
  }
  const find = (key, id) => list(key).find((item) => item.id === id)
  const navigate = (next, id = "") => {
    routerNavigate(`${paths[next]}${id ? `/${encodeURIComponent(id)}` : ""}`)
    setDetail(null)
  }
  const open = (key, entry, defaults = {}, options = {}) => {
    if (key === "Agenda" && !apiMode) {
      setNotice("Não foi possível cadastrar na agenda no momento.")
      return
    }
    if (!["Clientes", "Projetos", "Agenda", "Orçamentos", "Financeiro", "Acompanhamentos", "Contratos"].includes(key)) return
    setEditor(key)
    setProjectImageFile(null)
    setError("")
    setFieldErrors({})
    setDetail(null)
    const nextForm =
      entry || {
        id: "",
        name: "",
        date: today(),
        status:
          key === "Clientes" && apiClientPage ? "" : key === "Financeiro"
            ? "Pago"
            : key === "Projetos"
              ? "A iniciar"
              : key === "Orçamentos"
                ? "Rascunho"
              : key === "Acompanhamentos"
                ? "Pendente"
                : "A confirmar",
        kind: key === "Financeiro" ? "Receita" : "Sessão",
        type:
          key === "Acompanhamentos"
            ? "Orçamento"
            : key === "Financeiro"
              ? "Sinal"
              : "Tatuagem",
        location: "Mauá",
        channel: "",
        method: "Pix",
        pre: "Sim",
        post: "Sim",
        accepted: "Não",
        changes: "5",
        ...defaults,
      }
    if (
      !entry &&
      Object.prototype.hasOwnProperty.call(nextForm, "date") &&
      !nextForm.date
    ) {
      nextForm.date = today()
    }
    setForm(nextForm)
    const steps = getFormSteps(key, nextForm)
    const preferredStep = options.stepId || stepForSection(key, options.section, nextForm)
    const preferredIndex = steps.findIndex((step) => step.id === preferredStep)
    setStepIndex(preferredIndex >= 0 ? preferredIndex : 0)
  }
  const clientStatus = (id) =>
    (apiClients.client?.id === id ? apiClients.client.status : find("Clientes", id)?.status) || ""
  const status = (item) => item.status || ""
  const normalizedStatus = (value) =>
    String(value || "")
      .replaceAll("_", " ")
      .trim()
      .toLocaleLowerCase("pt-BR")
  const normalizedProjectStatus = (value) => {
    const normalized = normalizedStatus(value)
    if (["orcamento", "planejamento"].includes(normalized)) return "a iniciar"
    if (normalized === "em andamento") return "em andamento"
    if (normalized === "concluido") return "finalizado"
    if (normalized === "cancelado") return "cancelado"
    return normalized
  }
  const projectStatusLabel = (value) => {
    const normalized = normalizedProjectStatus(value)
    if (!normalized) return ""
    return normalized[0].toLocaleUpperCase("pt-BR") + normalized.slice(1)
  }
  const statusLabel = (value) => {
    const normalized = normalizedStatus(value)
    if (!normalized) return ""
    return normalized[0].toLocaleUpperCase("pt-BR") + normalized.slice(1)
  }
  const projectStatusClass = (value) => {
    switch (normalizedProjectStatus(value)) {
      case "a iniciar":
        return "project-status-starting"
      case "em andamento":
        return "project-status-progress"
      case "finalizado":
        return "project-status-finished"
      case "cancelado":
        return "project-status-cancelled"
      default:
        return ""
    }
  }
  const sessionStatus = status
  const save = async () => {
    if (!["Clientes", "Projetos", "Agenda", "Orçamentos", "Financeiro", "Acompanhamentos", "Contratos"].includes(editor)) return
    if (savingInEditor) return
    const validationErrors = validateForm(editor, form)
    setFieldErrors(validationErrors)
    if (Object.keys(validationErrors).length) {
      setError("Corrija os campos obrigatórios para finalizar o cadastro.")
      return
    }
    setError("")
    try {
      if (editor === "Clientes") {
        const saved = await apiClients.save(form)
        setEditor("")
        setNotice("Cliente salvo com sucesso.")
        routerNavigate(`${paths.Clientes}/${saved.id}`, { state: { notice: "Cliente salvo com sucesso." } })
      } else if (editor === "Projetos") {
        const { project, imageError } = await apiProjects.save(form, projectImageFile)
        setEditor("")
        setProjectImageFile(null)
        const projectNotice = projectImageFile ? "Projeto e imagem salvos com sucesso." : "Projeto salvo com sucesso."
        const nextNotice = imageError ? "" : projectNotice
        setNotice(nextNotice)
        routerNavigate(`${paths.Projetos}/${project.id}`, {
          state: { notice: nextNotice, imageUploadError: imageError },
        })
      } else if (editor === "Agenda") {
        const saved = await apiAgenda.save(form)
        setEditor("")
        if (saved.date) setFocus(saved.date)
        setNotice(form.id ? "Atividade atualizada na agenda." : "Atividade cadastrada na agenda.")
        if (page !== "Agenda") navigate("Agenda")
      } else if (editor === "Orçamentos") {
        await apiBudgets.save(form)
        setEditor("")
        setNotice("Orçamento salvo com sucesso.")
      } else if (editor === "Financeiro") {
        await apiFinance.save(form)
        setEditor("")
        setNotice("Movimentação salva com sucesso.")
      } else if (editor === "Acompanhamentos") {
        await apiFollowUps.save(form)
        setEditor("")
        setNotice("Acompanhamento salvo com sucesso.")
      } else if (editor === "Contratos") {
        await apiContracts.save(form)
        setEditor("")
        setNotice("Contrato salvo com sucesso.")
      }
    } catch (failure) {
      setError(failure.message)
    }
  }
  const related = (key, entry) =>
    list(key).filter((item) =>
      page === "Clientes"
        ? item.clientId === entry.id ||
          (item.projectId && find("Projetos", item.projectId)?.clientId === entry.id)
        : item.projectId === entry.id,
    )
  const context =
    apiClientPage && apiClients.detailState === "success" && apiClients.client?.id === selected
      ? apiClients.client
      : apiProjectPage && apiProjects.detailState === "success" && apiProjects.project?.id === selected
        ? apiProjects.project
        : null
  const clientContext =
    page === "Clientes"
      ? context ?? (selected ? { id: selected, name: "Cliente" } : null)
      : null
  const effectiveContext = page === "Clientes" ? clientContext : context
  const deleteClient = async () => {
    if (!context || !window.confirm(`Excluir ${context.name}?`)) return
    try {
      await apiClients.remove(context.id)
      routerNavigate(paths.Clientes, { state: { notice: "Cliente excluído com sucesso." } })
    } catch (failure) {
      setNotice(failure.message)
    }
  }
  const deleteProject = async () => {
    if (!context || !window.confirm(`Excluir ${context.name}?`)) return
    try {
      await apiProjects.remove(context.id)
      routerNavigate(paths.Projetos, { state: { notice: "Projeto excluído com sucesso." } })
    } catch (failure) {
      setNotice(failure.message)
    }
  }
  const addProjectRecord = (collection) => {
    const values = collection === "Agenda" ? { ...defaults, kind: "Sessão" }
      : collection === "Orçamentos" ? {
        ...defaults,
        name: `Orçamento ${context.name}`,
        deposit: "0",
        estimate: context.estimate || "1",
        expires: context.expires || "",
      } : defaults
    open(collection, undefined, values)
  }
  const budgets = list("Orçamentos").filter((item) => !context || item.projectId === context.id)
  const defaults = context
    ? page === "Clientes"
      ? { clientId: context.id }
      : { projectId: context.id, clientId: context.clientId }
    : clientContext
      ? { clientId: clientContext.id }
      : {}
  const editorSteps = editor ? getFormSteps(editor, form) : []
  const activeStep = editorSteps[stepIndex] || null
  const savingInEditor =
    (editor === "Clientes" && apiClients.saving) ||
    (editor === "Projetos" && apiProjects.saving) ||
    (editor === "Agenda" && apiAgenda.saving) ||
    (editor === "Orçamentos" && apiBudgets.saving) ||
    (editor === "Financeiro" && apiFinance.saving) ||
    (editor === "Acompanhamentos" && apiFollowUps.saving) ||
    (editor === "Contratos" && apiContracts.saving)
  const editorError = {
    Clientes: apiClients.error,
    Projetos: apiProjects.error,
    Agenda: apiAgenda.error,
    Orçamentos: apiBudgets.error,
    Financeiro: apiFinance.error,
    Acompanhamentos: apiFollowUps.error,
    Contratos: apiContracts.error,
  }[editor]
  const closeEditor = () => {
    setEditor("")
    setProjectImageFile(null)
    setFieldErrors({})
    setError("")
  }
  const updateEditorField = (key, value) => {
    setFieldErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
    setForm((previous) => ({
      ...previous,
      [key]: value,
      ...(key === "projectId" ? {
        clientId: find("Projetos", value)?.clientId || previous.clientId,
        sessionId: "",
      } : {}),
    }))
  }
  const advanceStep = () => {
    if (!activeStep) return
    const errors = validateFormStep(editor, form, activeStep.id)
    setFieldErrors(errors)
    if (Object.keys(errors).length) {
      setError("Corrija os campos obrigatórios desta etapa para avançar.")
      return
    }
    setError("")
    setStepIndex((current) => Math.min(current + 1, editorSteps.length - 1))
  }
  const goBackStep = () => {
    setError("")
    setStepIndex((current) => Math.max(current - 1, 0))
  }
  const normalizeUrl = (url) => {
    const value = typeof url === "string" ? url.trim() : ""
    if (!value) return ""
    if (/^[a-z][a-z\d+.-]*:\/\//i.test(value)) return value
    if (/^\/\//.test(value)) return `https:${value}`
    if (/\s/.test(value)) return ""
    if (/^www\./i.test(value)) return `https://${value}`
    if (value.includes(".") || value.includes("/")) return `https://${value}`
    return ""
  }
  const rows = (entries, key) => {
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
            <Button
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
                      {dateLabel(item.date)}
                    </span>
                    <strong className={cssClass("budget-name")}>
                      {item.name}
                    </strong>
                    <span className={cssClass("budget-value")}>
                      {money(number(item.total))}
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
                          {`${dateLabel(item.date)} ${item.start || ""} · ${item.location || item.type || ""}`}
                        </small>
                      )}
                    </span>
                  </>
                )}
                {key !== "Orçamentos" &&
                  (key === "Agenda" ? (
                    <AppointmentBadges kind={item.kind} status={state} />
                  ) : (
                    <span
                      className={cssClass(
                        `tag ${statusTone(state)} ${key === "Projetos" ? `tag-project-status ${projectStatusClass(state)}` : ""}`,
                      )}
                    >
                      {key === "Financeiro"
                        ? `${money(number(item.value))} · ${state}`
                        : key === "Projetos"
                          ? projectStatusLabel(state)
                          : key === "Clientes"
                          ? statusLabel(state)
                          : state}
                    </span>
                  ))}
              </span>
            </Button>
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
  return (
    <WorkspaceLayout page={page} onExit={onExit}>
      <div className={cssClass("main-wrap")}>
        <main
          className={cssClass(
            `workspace page-${page.toLowerCase()} ${
              effectiveContext ? "has-context" : ""
            }`,
          )}
        >
          {imageUploadError ? (
            <div className={cssClass("feedback-toast")}>
              <div className={cssClass("feedback gap-3")}>
                <div role="alert">
                  <strong>Projeto salvo. A imagem não foi enviada.</strong>
                  <p>{imageUploadError} Para tentar de novo, use Adicionar referência neste projeto.</p>
                </div>
                <Button variant="subtle" onClick={() => setDismissedImageNotice(routeLocation.key)}>Fechar</Button>
              </div>
            </div>
          ) : notice && (
            <div className={cssClass("feedback-toast")} role="status">
              <div className={cssClass("feedback")}>
                <span>{notice}</span>
                <Button variant="subtle" onClick={() => setNotice("")}>
                  Fechar
                </Button>
              </div>
            </div>
          )}
          <div className={cssClass("page-header")}>
            <div className={cssClass(effectiveContext ? "client-heading" : undefined)}>
              {effectiveContext && (
                <IconButton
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
                <div
                  role="heading"
                  aria-level={1}
                  className={cssClass("page-title")}
                >
                  {effectiveContext?.name ||
                    (page === "Início"
                      ? `Olá, ${(profile.name || "").trim().split(/\s+/)[0] || "usuário"}!`
                      : page)}
                </div>
                {effectiveContext && (
                  <span
                    className={cssClass(
                      `tag ${statusTone(page === "Projetos" ? status(effectiveContext) : clientStatus(effectiveContext.id))} ${page === "Projetos" ? `tag-project-status ${projectStatusClass(status(effectiveContext))}` : ""}`,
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
                <Button variant="subtle" onClick={() => navigate("Agenda")}>
                  Ver agenda
                </Button>
              )}
                {page === "Financeiro" && (
                  <FinanceViewActions period={period} onPeriodChange={setPeriod} onCreate={(kind) => open("Financeiro", undefined, { kind })} />
                )}
              {page !== "Início" &&
                page !== "Agenda" &&
                page !== "Financeiro" &&
                !context && (
                  <Button
                    disabled={!(["Clientes", "Projetos"].includes(page))}
                    title={!(["Clientes", "Projetos"].includes(page)) ? "Funcionalidade indisponível no momento" : undefined}
                    onClick={() =>
                      open(
                        context
                          ? page
                          : page === "Clientes"
                            ? "Clientes"
                            : page === "Projetos"
                              ? "Projetos"
                              : page === "Financeiro"
                                ? "Financeiro"
                                : "Agenda",
                        context,
                      )
                    }
                  >
                    {context
                      ? "Editar dados"
                      : page === "Clientes"
                        ? "+ Novo cliente"
                        : page === "Projetos"
                          ? "+ Novo projeto"
                          : page === "Financeiro"
                            ? "+ Registrar pagamento"
                            : "+ Nova sessão"}
                  </Button>
                )}
            </div>
          </div>
            {selected && !context && page !== "Clientes" && !["Clientes", "Projetos"].includes(page) ? (
              <Panel title={page}><p role="status">Este conteúdo ainda não está disponível.</p><Button as={Link} to={paths[page]} variant="neutral">Voltar para {page.toLowerCase()}</Button></Panel>
            ) : selected && !context && page !== "Clientes" ? (
              (apiClientPage ? apiClients.detailState : apiProjects.detailState) === "notFound" ? (
              <Panel title="Registro não encontrado">
                <p>{apiClientPage ? "Cliente não encontrado." : "Projeto não encontrado."}</p>
                <Button as={Link} to={paths[page]} variant="neutral">Voltar para {page.toLowerCase()}</Button>
              </Panel>
              ) : (apiClientPage ? apiClients.detailState : apiProjects.detailState) === "error" ? (
                <Panel title={apiClientPage ? "Falha ao carregar cliente" : "Falha ao carregar projeto"}><p role="alert">{apiClientPage ? apiClients.loadError : apiProjects.loadError}</p><Button variant="neutral" onClick={apiClientPage ? apiClients.reload : apiProjects.reload}>Tentar novamente</Button></Panel>
              ) : <Panel title={apiClientPage ? "Dados do cliente" : "Dados do projeto"}><p role="status">{apiClientPage ? "Carregando cliente…" : "Carregando projeto…"}</p></Panel>
            ) : page === "Início" ? (
              <HomeView
                token={profile.token}
                agenda={apiAgenda}
                projects={apiProjects}
                followUps={apiFollowUps}
                transactions={list("Financeiro")}
                today={today()}
                formatDate={dateLabel}
                renderAppointments={(entries) => rows(entries, "Agenda")}
                onInspect={setDetail}
              />
          ) : clientContext ? (
            <ClientDetailView
              key={clientContext.id}
              client={clientContext}
              token={profile.token}
              fields={fields.Clientes}
              statusText={statusLabel(status(clientContext))}
              folderHref={normalizeUrl(clientContext.folder || clientContext.linkPasta)}
              editable={Boolean(context)}
              saving={apiClients.saving}
              onEdit={(section) => open("Clientes", context, {}, { section })}
              onDelete={deleteClient}
              onAdd={(collection) => open(
                collection,
                undefined,
                collection === "Agenda" ? { ...defaults, kind: "Sessão" } : defaults,
              )}
              onFeedback={setNotice}
              sections={{
                Agenda: rows(
                  related("Agenda", clientContext)
                    .filter((item) => item.kind === "Sessão" && item.date >= today() && item.status !== "Cancelada")
                    .sort((a, b) => a.date.localeCompare(b.date)),
                  "Agenda",
                ),
                Projetos: rows(related("Projetos", clientContext), "Projetos"),
                Acompanhamentos: rows(related("Acompanhamentos", clientContext), "Acompanhamentos"),
                Financeiro: rows(related("Financeiro", clientContext).filter((item) => item.kind !== "Despesa"), "Financeiro"),
              }}
            />
          ) : effectiveContext ? (
            <ProjectDetailView
              key={effectiveContext.id}
              project={effectiveContext}
              token={profile.token}
              professional={profile.name}
              fields={fields.Projetos}
              statusText={projectStatusLabel(status(effectiveContext))}
              clientName={find("Clientes", effectiveContext.clientId)?.name}
              folderHref={normalizeUrl(effectiveContext.folder)}
              saving={apiProjects.saving}
              onEdit={(section) => open("Projetos", context, {}, { section })}
              onDelete={deleteProject}
              onAdd={addProjectRecord}
              onFeedback={setNotice}
              sections={{
                Agenda: rows(
                  related("Agenda", effectiveContext)
                    .filter((item) => item.kind === "Sessão")
                    .sort((a, b) => a.date.localeCompare(b.date)),
                  "Agenda",
                ),
                Orçamentos: rows(budgets, "Orçamentos"),
                Financeiro: rows(related("Financeiro", effectiveContext), "Financeiro"),
              }}
            />
          ) : page === "Agenda" ? (
            <AgendaView
              available={apiMode}
              agenda={apiAgenda}
              focus={focus}
              setFocus={setFocus}
              projectStatuses={projectStatuses}
              getProjectStatus={(id) => find("Projetos", id)?.status || ""}
              onCreate={(collection, values) => open(collection, undefined, values)}
              onInspect={(entry) => setDetail({ ...entry, collection: "Agenda" })}
            />
             ) : page === "Financeiro" ? (
               <FinanceView
                 period={period}
                 transactions={list("Financeiro")}
                 clients={list("Clientes")}
                 projects={list("Projetos")}
                 onInspect={(entry) => setDetail({ ...entry, collection: "Financeiro" })}
                 unavailable={apiFinance.listState !== "success"}
               />
             ) : (
               <RecordsListView
                 key={page}
                 page={page}
                 entries={list(page)}
                 activeApiViewModel={activeApiViewModel}
                 projectStatuses={projectStatuses}
                 getStatus={page === "Clientes" ? (item) => clientStatus(item.id) : status}
                 renderRows={rows}
               />
             )}
        </main>
      </div>
      <StudioEditorDialog
        editor={editor}
        form={form}
        fields={fields[editor] || []}
        fieldErrors={fieldErrors}
        projectImageFile={projectImageFile}
        setProjectImageFile={setProjectImageFile}
        onFieldChange={updateEditorField}
        editorSteps={editorSteps}
        stepIndex={stepIndex}
        advanceStep={advanceStep}
        goBackStep={goBackStep}
        save={save}
        onClose={closeEditor}
        savingInEditor={savingInEditor}
        locked={editor === "Projetos" && apiProjects.saving}
        error={error || editorError}
        list={list}
        apiClientPage={apiClientPage}
      />
      <Modal
        className={cssClass("floating-glass")}
        isOpen={!!detail}
        title={detail?.name}
        onClose={() => setDetail(null)}
        size="large"
        footer={
          detail && (
            <>
              <Button
                variant="neutral"
                onClick={() => {
                  if (
                    detail.collection === "Orçamentos" &&
                    detail.source === "project"
                  ) {
                    const project = find("Projetos", detail.projectId)
                    if (project) {
                      open("Projetos", project, {}, { section: "Orçamento" })
                    }
                  } else open(detail.collection, detail)
                }}
              >
                Editar dados
              </Button>
              {detail.collection === "Agenda" && (
                <Button
                  variant="neutral"
                  onClick={() => open("Agenda", detail, {})}
                >
                  Remarcar / cancelar
                </Button>
              )}
              {detail.projectId && (
                <Button
                  variant="neutral"
                  onClick={() => navigate("Projetos", detail.projectId)}
                >
                  Ver projeto
                </Button>
              )}
              {detail.clientId && (
                <Button
                  variant="neutral"
                  onClick={() => navigate("Clientes", detail.clientId)}
                >
                  Ver cliente
                </Button>
              )}
              {detail.collection === "Agenda" && detail.kind === "Sessão" && (
                <Button
                  onClick={() =>
                      open("Financeiro", undefined, {
                        projectId: detail.projectId,
                        clientId: detail.clientId,
                        sessionId: detail.sourceId || detail.id,
                        name: `Pagamento ${detail.name}`,
                      })
                  }
                >
                  Registrar pagamento
                </Button>
              )}
              {detail.collection === "Financeiro" &&
                detail.status === "Pendente" && (
                  <Button
                    onClick={() =>
                      open("Financeiro", { ...detail, status: "Pago" })
                    }
                  >
                    Dar baixa
                  </Button>
                )}
              {detail.collection === "Contratos" && (
                <Button onClick={() => window.print()}>
                  Imprimir / salvar PDF
                </Button>
              )}
            </>
          )
        }
      >
        {detail && (
          <div
            className={cssClass(
              detail.collection === "Contratos" ? "contract-document" : "",
            )}
          >
            {detail.collection === "Contratos" && (
              <>
                <p>MINUTA {detail.id}</p>
                <p>
                  Cliente: {find("Clientes", detail.clientId)?.name} - Projeto:{" "}
                  {find("Projetos", detail.projectId)?.name}
                </p>
                <p>
                  Valor:{" "}
                  {money(number(find("Projetos", detail.projectId)?.total))} -
                  Sinal:{" "}
                  {money(number(find("Projetos", detail.projectId)?.deposit))}
                </p>
                <p>
                  Documento sem assinatura digital. Revise as condições antes da
                  formalização.
                </p>
              </>
            )}
            <dl className={cssClass("detail-grid")}>
              {(fields[detail.collection] || [])
                .filter(([key]) => detail[key] !== undefined && detail[key] !== "")
                .filter(
                  ([key]) =>
                    !(
                      detail.collection === "Agenda" &&
                      detail.kind !== "Sessão" &&
                      key === "location"
                    ),
                )
                .map(([key, label, type]) => (
                  <div key={key}>
                    <dt>{label}</dt>
                    <dd>
                      {type &&
                      typeof type === "string" &&
                      ["Clientes", "Projetos", "Agenda"].includes(type)
                        ? find(type, detail[key])?.name || "Não encontrado"
                        : key === "date" || key === "expires"
                          ? dateLabel(detail[key])
                          : [
                                "value",
                                "total",
                                "deposit",
                                "perSession",
                              ].includes(key)
                            ? money(number(detail[key]))
                            : key === "status" && detail.collection === "Agenda"
                              ? sessionStatus(detail)
                              : detail[key]}
                    </dd>
                  </div>
                ))}
            </dl>
          </div>
        )}
      </Modal>
    </WorkspaceLayout>
  )
}
