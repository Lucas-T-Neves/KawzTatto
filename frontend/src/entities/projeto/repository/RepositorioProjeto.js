import { apiRequest } from "@/shared/api/clienteHttp.js"
import { repositorioImagem, validarImagemProjeto } from "./RepositorioImagem.js"
import { converterProjetoParaApi } from "../model/mapeadorProjeto.js"

export default class RepositorioProjeto {
  constructor(token, profile) {
    this.token = token
    this.profile = profile
  }

  list(pagina = 0, signal) {
    return apiRequest(`/api/v1/projetos?pagina=${pagina}&tamanho=20`, { token: this.token, signal })
  }

  get(id, signal) {
    return apiRequest(`/api/v1/projetos/${encodeURIComponent(id)}`, { token: this.token, signal })
  }

  save(form) {
    return apiRequest(`/api/v1/projetos${form.id ? `/${encodeURIComponent(form.id)}` : ""}`, {
      token: this.token,
      method: form.id ? "PUT" : "POST",
      body: converterProjetoParaApi(form, this.profile),
    })
  }

  async saveWithReference(form, file) {
    if (!file || form.id) {
      return { project: await this.save(form), imageError: "" }
    }

    const validationError = validarImagemProjeto(file)
    if (validationError) throw new Error(validationError)
    const project = await this.save(form)
    try {
      await repositorioImagem.upload(project.id, file, this.token)
      return { project, imageError: "" }
    } catch (failure) {
      return { project, imageError: failure.message }
    }
  }

  remove(id) {
    return apiRequest(`/api/v1/projetos/${encodeURIComponent(id)}`, { token: this.token, method: "DELETE" })
  }
}
