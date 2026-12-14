import { formularios } from "./camposCadastro.js"
import { clientPersonalFields, clientPreferenceFields } from "./formularios/clienteModel.js"
import { secoesProjeto } from "./formularios/projetoModel.js"

export { clientPersonalFields, clientPreferenceFields, secoesProjeto }

const agendaSessionFields = [
  "name",
  "projectId",
  "clientId",
  "date",
  "start",
  "end",
  "location",
  "status",
  "notes",
]

const agendaActivityFields = ["name", "date", "start", "end", "notes"]

const financeExpenseFields = ["projectId", "name", "value", "date", "notes"]

const financeIncomeFields = [
  "projectId",
  "type",
  "value",
  "date",
  "method",
  "status",
]

export function obterEtapas(editor, form = {}) {
  const etapas = formularios[editor]?.etapas
  return typeof etapas === "function" ? etapas(form) : etapas || []
}

export function camposDaEtapa(editor, form, stepId) {
  return (
    obterEtapas(editor, form).find((step) => step.id === stepId)?.fields || []
  )
}

export function etapaDaSecao(editor, section, form) {
  const mapped = formularios[editor]?.secoes?.[section]
  if (mapped) return mapped
  return obterEtapas(editor, form)[0]?.id || ""
}

export function validarEtapa(editor, form, stepId) {
  const run = formularios[editor]?.validacoes?.[stepId]
  return run ? run(form) : {}
}

export function validarFormulario(editor, form) {
  return obterEtapas(editor, form).reduce(
    (errors, step) => ({ ...errors, ...validarEtapa(editor, form, step.id) }),
    {},
  )
}

export function camposVisiveis(editor, form, section) {
  if (editor === "Clientes")
    return section === "Dados pessoais"
      ? clientPersonalFields
      : section === "Preferências"
        ? clientPreferenceFields
        : camposDaEtapa(editor, form, section)
  if (editor === "Projetos") return secoesProjeto[section] || []
  if (editor === "Acompanhamentos")
    return [
      "clientId",
      "projectId",
      "sessionId",
      "type",
      "date",
      "status",
      "notes",
    ]
  if (editor === "Agenda")
    return form.kind === "Sessão"
      ? agendaSessionFields
      : agendaActivityFields
  if (editor === "Financeiro")
    return form.kind === "Despesa"
      ? financeExpenseFields
      : financeIncomeFields
  if (editor === "Orçamentos")
    return [
      "name",
      "date",
      "projectId",
      "clientId",
      "status",
      "total",
      "deposit",
      "estimate",
      "method",
      "expires",
      "accepted",
    ]
  return null
}
