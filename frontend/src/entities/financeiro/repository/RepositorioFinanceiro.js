import { apiRequest } from "@/shared/api/clienteHttp.js"
import { converterFinanceiroParaApi } from "../model/mapeadorFinanceiro.js"

export default class RepositorioFinanceiro {
  constructor(token) {
    this.token = token
  }

  list(signal) {
    return apiRequest("/api/v1/movimentacoes?pagina=0&tamanho=200", { token: this.token, signal })
  }

  save(form) {
    const hasId = Boolean(form.id)
    return apiRequest(`/api/v1/movimentacoes${hasId ? `/${encodeURIComponent(form.id)}` : ""}`, {
      token: this.token,
      method: hasId ? "PUT" : "POST",
      body: converterFinanceiroParaApi(form),
    })
  }

  remove(id) {
    return apiRequest(`/api/v1/movimentacoes/${encodeURIComponent(id)}`, {
      token: this.token,
      method: "DELETE",
    })
  }
}
