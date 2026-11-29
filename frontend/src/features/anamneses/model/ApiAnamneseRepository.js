import { apiDownload, apiRequest } from "../../../shared/model/http.js"

// Status vindos do backend: READY (PDF gerado) e PENDING (sem PDF ainda).
export const fromApiAnamnese = (item) => ({
  id: String(item.id),
  sessionId: String(item.sessaoId),
  projectId: String(item.projetoId),
  title: item.titulo || "Anamnese",
  sessionDate: item.sessaoDataHorario || "",
  status: item.status === "READY" || item.pdfUrl ? "ready" : "pending",
  fileUrl: item.pdfUrl || "",
  signedUrl: item.documentoAssinadoUrl || "",
})

const clean = (value) => {
  const text = typeof value === "string" ? value.trim() : value
  return text === "" ? null : text
}

/** Converte o formulário simplificado de anamnese no AnamneseInput do backend. */
export function toApiAnamnese(form) {
  if (!form.sessionId) throw new Error("Selecione a sessão da anamnese.")
  if (!form.name?.trim()) throw new Error("Informe o nome do cliente na anamnese.")
  const saude = {}
  for (const key of form.healthKeys || []) saude[key] = Boolean(form.health?.[key])
  return {
    nome: form.name.trim(),
    dataNascimento: clean(form.birthDate),
    ocupacao: clean(form.occupation),
    telefone: clean(form.phone),
    whatsapp: Boolean(form.whatsapp),
    endereco: clean(form.address),
    rg: clean(form.rg),
    cpf: clean(form.cpf),
    saude,
    procedimento: { observacoes: clean(form.notes) },
  }
}

export default class ApiAnamneseRepository {
  constructor(token) {
    this.token = token
  }

  async listByProject(projectId, signal) {
    const items = await apiRequest(`/api/v1/projetos/${encodeURIComponent(projectId)}/anamneses`, {
      token: this.token,
      signal,
    })
    return items.map(fromApiAnamnese)
  }

  create(form) {
    return apiRequest(`/api/v1/sessoes/${encodeURIComponent(form.sessionId)}/anamnese`, {
      token: this.token,
      method: "POST",
      body: toApiAnamnese(form),
    })
  }

  generatePdf(id) {
    return apiRequest(`/api/v1/anamneses/${encodeURIComponent(id)}/pdf`, { token: this.token, method: "POST" })
  }

  download(id) {
    return apiDownload(`/api/v1/anamneses/${encodeURIComponent(id)}/download`, {
      token: this.token,
      fallbackName: `anamnese-${id}.pdf`,
    })
  }
}
