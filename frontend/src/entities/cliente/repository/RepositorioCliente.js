import { apiRequest } from "@/shared/api/clienteHttp.js"
import { converterClienteParaApi } from "../model/mapeadorCliente.js"

export default class RepositorioCliente {
  constructor(token) { this.token = token }
  list(pagina = 0, signal) {
    return apiRequest(`/api/v1/clientes?pagina=${pagina}&tamanho=20`, { token: this.token, signal })
  }
  get(id, signal) {
    return apiRequest(`/api/v1/clientes/${encodeURIComponent(id)}`, { token: this.token, signal })
  }
  save(form) {
    return apiRequest(`/api/v1/clientes${form.id ? `/${encodeURIComponent(form.id)}` : ""}`, {
      token: this.token, method: form.id ? "PUT" : "POST", body: converterClienteParaApi(form),
    })
  }
  remove(id) {
    return apiRequest(`/api/v1/clientes/${encodeURIComponent(id)}`, { token: this.token, method: "DELETE" })
  }
}
