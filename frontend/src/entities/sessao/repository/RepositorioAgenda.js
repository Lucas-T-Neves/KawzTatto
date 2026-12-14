import { apiRequest } from "@/shared/api/clienteHttp.js"
import { fromApiActivity, fromApiSession, toApiActivity, toApiSession, resolveEntry } from "../model/mapeadorAgenda.js"

export default class RepositorioAgenda {
  constructor(token, tatuadorId) {
    this.token = token
    this.tatuadorId = tatuadorId
  }

  list(signal) {
    return Promise.all([
      apiRequest(`/api/v1/tatuadores/${encodeURIComponent(this.tatuadorId)}/atividades`, {
        token: this.token,
        signal,
      }),
      apiRequest("/api/v1/sessoes?pagina=0&tamanho=200", {
        token: this.token,
        signal,
      }),
    ]).then(([activities, sessionsPage]) => {
      const sessions = Array.isArray(sessionsPage?.content)
        ? sessionsPage.content
        : Array.isArray(sessionsPage)
          ? sessionsPage
          : []
      return [
        ...activities.map(fromApiActivity),
        ...sessions.map(fromApiSession),
      ]
    })
  }

  save(form) {
    const { entryType, sourceId } = resolveEntry(form, form.kind)
    const isSession = entryType === "sessao"
    const body = isSession
      ? toApiSession(form)
      : toApiActivity(form, this.tatuadorId)
    const hasId = Boolean(sourceId)
    const path = isSession
      ? `/api/v1/sessoes${hasId ? `/${encodeURIComponent(sourceId)}` : ""}`
      : `/api/v1/atividades${hasId ? `/${encodeURIComponent(sourceId)}` : ""}`
    return apiRequest(path, {
      token: this.token,
      method: hasId ? "PUT" : "POST",
      body,
    }).then((saved) => (isSession ? fromApiSession(saved) : fromApiActivity(saved)))
  }

  remove(entry) {
    const { entryType, sourceId } = resolveEntry(entry)
    const path =
      entryType === "sessao"
        ? `/api/v1/sessoes/${encodeURIComponent(sourceId)}`
        : `/api/v1/atividades/${encodeURIComponent(sourceId)}`
    return apiRequest(path, {
      token: this.token,
      method: "DELETE",
    })
  }
}
