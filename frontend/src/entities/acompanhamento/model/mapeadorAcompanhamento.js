export const converterAcompanhamentoDaApi = (item) => ({
  id: String(item.id),
  clientId: item.clienteId ? String(item.clienteId) : "",
  projectId: "",
  sessionId: "",
  type: item.tipoContato || "Orçamento",
  date: item.dataPrevista || "",
  status: item.statusContato || "Pendente",
  notes: item.descricaoObservacao || "",
  name: item.descricaoObservacao || `${item.tipoContato || "Acompanhamento"}`,
  source: "api",
})

export function converterAcompanhamentoParaApi(form) {
  if (!form.clientId) throw new Error("Selecione o cliente do acompanhamento.")
  if (!form.date) throw new Error("Informe a data prevista.")
  return {
    clienteId: Number(form.clientId),
    tipoContato: (form.type || "Orçamento").trim(),
    statusContato: (form.status || "Pendente").trim(),
    dataPrevista: form.date,
    dataRealizacao: form.status === "Realizado" ? form.date : null,
    descricaoObservacao: form.notes?.trim() || null,
    proximaAcao: null,
  }
}
