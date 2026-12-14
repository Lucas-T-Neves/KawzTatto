const title = (value = "") => {
  if (!value) return ""
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
}

const money = (value) => (value == null ? "" : String(value))

export const converterFinanceiroDaApi = (item) => ({
  id: String(item.id),
  name: item.categoria || "Movimentação",
  projectId: item.projetoId ? String(item.projetoId) : "",
  sessionId: "",
  kind: item.naturezaTransacao === "SAIDA" ? "Despesa" : "Receita",
  type: item.categoria || "Outro",
  value: money(item.valorMonetario),
  date: item.dataOcorrencia || "",
  method: item.formaPagamento || "",
  status: title(item.statusPagamento || ""),
  notes: "",
  source: "api",
})

const amount = (value) => {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) throw new Error("Informe um valor válido.")
  return parsed
}

export function converterFinanceiroParaApi(form) {
  if (!form.projectId) throw new Error("Selecione o projeto da movimentação.")
  if (!form.date) throw new Error("Informe a data da movimentação.")
  if (!form.status?.trim()) throw new Error("Informe o status da movimentação.")
  const kind = form.kind === "Despesa" ? "SAIDA" : "ENTRADA"
  return {
    projetoId: Number(form.projectId),
    naturezaTransacao: kind,
    categoria: (form.type || form.name || "Outro").trim(),
    dataOcorrencia: form.date,
    valorMonetario: amount(form.value),
    formaPagamento: form.method?.trim() || null,
    statusPagamento: form.status.trim().toLowerCase(),
  }
}
