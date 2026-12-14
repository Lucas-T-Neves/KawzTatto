import { apiRequest } from "@/shared/api/clienteHttp.js"
import { converterAcompanhamentoParaApi } from "../model/mapeadorAcompanhamento.js"

export default class RepositorioAcompanhamento {
  constructor(token) {
    this.token = token
  }

  list(signal) {
    return apiRequest("/api/v1/follow-ups", { token: this.token, signal })
  }

  save(form) {
    const hasId = Boolean(form.id)
    return apiRequest(`/api/v1/follow-ups${hasId ? `/${encodeURIComponent(form.id)}` : ""}`, {
      token: this.token,
      method: hasId ? "PUT" : "POST",
      body: converterAcompanhamentoParaApi(form),
    })
  }

  remove(id) {
    return apiRequest(`/api/v1/follow-ups/${encodeURIComponent(id)}`, {
      token: this.token,
      method: "DELETE",
    })
  }
}
