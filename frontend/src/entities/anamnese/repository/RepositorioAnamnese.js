import { axiosRequest, createAxiosRequest } from "@/shared/api/clienteHttp.js"

const idPath = encodeURIComponent

export default class RepositorioAnamnese {
  constructor(token, client) {
    this.token = token
    this.send = client ? createAxiosRequest(client) : axiosRequest
  }

  request(url, config = {}) {
    return this.send(url, { ...config, token: this.token })
  }

  async list(projectId, signal) {
    const result = await this.request(`/api/v1/projetos/${idPath(projectId)}/anamneses`, { signal })
    if (!Array.isArray(result)) throw new Error("Não foi possível carregar as fichas. Tente novamente.")
    return result
  }

  async listSessions(projectId, signal) {
    const sessions = []
    let page = 0
    let result
    do {
      result = await this.request("/api/v1/sessoes", { params: { projetoId: projectId, pagina: page, tamanho: 100 }, signal })
      if (!Array.isArray(result?.content)) throw new Error("Não foi possível carregar as sessões. Tente novamente.")
      sessions.push(...result.content)
      page += 1
    } while (page < result.totalPages)
    return sessions.sort((a, b) => (a.dataHorario || "").localeCompare(b.dataHorario || ""))
  }

  getClient(clientId, signal) {
    return this.request(`/api/v1/clientes/${idPath(clientId)}`, { signal })
  }

  async create(sessionId, data) {
    const record = await this.request(`/api/v1/sessoes/${idPath(sessionId)}/anamnese`, { method: "POST", data })
    if (!record?.id) throw new Error("Não foi possível confirmar o cadastro. Atualize a lista antes de tentar novamente.")
    return record
  }

  get(id, signal) {
    return this.request(`/api/v1/anamneses/${idPath(id)}`, { signal })
  }

  generate(id) {
    return this.request(`/api/v1/anamneses/${idPath(id)}/pdf`, { method: "POST" })
  }

  uploadSigned(id, file) {
    const data = new FormData()
    data.append("arquivo", file)
    return this.request(`/api/v1/anamneses/${idPath(id)}/documento-assinado`, { method: "POST", data })
  }

  download(id, signed = false) {
    const documentPath = signed ? "/documento-assinado" : ""
    return this.request(`/api/v1/anamneses/${idPath(id)}${documentPath}/download`, {
      responseType: "blob",
      headers: { Accept: "application/pdf, application/problem+json" },
    })
  }
}
