export const converterContratoDaApi = (item, projectId = "", clientId = "") => ({
  id: String(item.id || item.contratoId),
  name: `Contrato ${projectId || item.nomeCliente || "Projeto"}`,
  projectId: projectId ? String(projectId) : "",
  clientId: clientId ? String(clientId) : "",
  status: item.statusContrato || "Rascunho",
  changes: item.limiteAlteracoesArte || "",
  delay: item.toleranciaAtraso || "",
  image: item.usoImagem || "",
  notes: item.pdfUrl ? `PDF: ${item.pdfUrl}` : "",
  source: "api",
})
