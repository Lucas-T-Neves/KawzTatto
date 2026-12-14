import { apiRequest } from "@/shared/api/clienteHttp.js"
import { converterOrcamentoParaApi } from "../model/mapeadorOrcamento.js"

export default class RepositorioOrcamento {
  constructor(token) {
    this.token = token
  }

  list(pagina = 0, signal) {
    return apiRequest(`/api/v1/orcamentos?pagina=${pagina}&tamanho=20`, { token: this.token, signal })
  }

  get(id, signal) {
    return apiRequest(`/api/v1/orcamentos/${encodeURIComponent(id)}`, { token: this.token, signal })
  }

  save(form) {
    const hasId = Boolean(form.id)
    return apiRequest(`/api/v1/orcamentos${hasId ? `/${encodeURIComponent(form.id)}` : ""}`, {
      token: this.token,
      method: hasId ? "PUT" : "POST",
      body: converterOrcamentoParaApi(form),
    })
  }

  remove(id) {
    return apiRequest(`/api/v1/orcamentos/${encodeURIComponent(id)}`, { token: this.token, method: "DELETE" })
  }
}
