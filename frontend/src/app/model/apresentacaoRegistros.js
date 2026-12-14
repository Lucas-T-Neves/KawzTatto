import { formatarData, formatarMoeda, numero } from "@/shared/lib/formatacao.js"

export const status = (item) => item.status || ""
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
export const projectStatusLabel = (value) => {
  const normalized = normalizedProjectStatus(value)
  if (!normalized) return ""
  return normalized[0].toLocaleUpperCase("pt-BR") + normalized.slice(1)
}
export const statusLabel = (value) => {
  const normalized = normalizedStatus(value)
  if (!normalized) return ""
  return normalized[0].toLocaleUpperCase("pt-BR") + normalized.slice(1)
}
export const projectStatusClass = (value) => {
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
export const sessionStatus = status
export const normalizeUrl = (url) => {
  const value = typeof url === "string" ? url.trim() : ""
  if (!value) return ""
  if (/^[a-z][a-z\d+.-]*:\/\//i.test(value)) return value
  if (/^\/\//.test(value)) return `https:${value}`
  if (/\s/.test(value)) return ""
  if (/^www\./i.test(value)) return `https://${value}`
  if (value.includes(".") || value.includes("/")) return `https://${value}`
  return ""
}

export function camposDetalhe(registro, campos = [], buscar) {
  function formatar(chave, tipo) {
    const valor = registro[chave]
    if (["Clientes", "Projetos", "Agenda"].includes(tipo)) {
      return buscar(tipo, valor)?.name || "Não encontrado"
    }
    if (["date", "expires"].includes(chave)) return formatarData(valor)
    if (["value", "total", "deposit", "perSession"].includes(chave)) return formatarMoeda(numero(valor))
    if (chave === "status" && registro.collection === "Agenda") return sessionStatus(registro)
    return valor
  }

  const atividade = registro.collection === "Agenda" && registro.kind !== "Sessão"
  return campos
    .filter(([chave]) => registro[chave] !== undefined && registro[chave] !== "")
    .filter(([chave]) => !(atividade && chave === "location"))
    .map(([chave, rotulo, tipo]) => ({ chave, rotulo, valor: formatar(chave, tipo) }))
}
