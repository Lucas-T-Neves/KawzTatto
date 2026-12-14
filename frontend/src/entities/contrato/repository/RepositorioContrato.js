import { apiRequest } from "@/shared/api/clienteHttp.js"
import { converterContratoDaApi } from "../model/mapeadorContrato.js"

export default class RepositorioContrato {
  constructor(token) {
    this.token = token
  }

  async listByProject(projectId, clientId, signal) {
    const item = await apiRequest(`/api/v1/projetos/${encodeURIComponent(projectId)}/contrato`, {
      token: this.token,
      signal,
    })
    return [converterContratoDaApi(item, projectId, clientId)]
  }

  save(form) {
    if (!form.projectId) throw new Error("Selecione o projeto do contrato.")
    const body = {
      limiteAlteracoesArte: form.changes?.trim() || null,
      toleranciaAtraso: form.delay?.trim() || null,
      usoImagem: form.image?.trim() || null,
    }
    if (form.id) {
      return apiRequest(`/api/v1/contratos/${encodeURIComponent(form.id)}`, {
        token: this.token,
        method: "PUT",
        body,
      })
    }
    return apiRequest("/api/v1/contratos", {
      token: this.token,
      method: "POST",
      body: { projetoId: Number(form.projectId), ...body },
    })
  }
}
