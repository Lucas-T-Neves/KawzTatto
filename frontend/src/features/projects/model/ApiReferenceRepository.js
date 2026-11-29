import { apiDownload, apiRequest } from "../../../shared/model/http.js"

// Limites espelham o backend (ImagemService); o backend continua sendo quem decide.
export const REFERENCE_LIMITS = {
  maxFiles: 10,
  maxBytes: 10 * 1024 * 1024,
  types: ["image/jpeg", "image/png", "image/webp", "image/gif"],
}

export const fromApiReference = (item) => ({
  id: String(item.id),
  projectId: String(item.projetoId),
  name: item.nome || "Referência",
  url: item.url || "",
  format: item.formato || "",
  width: item.larguraAltura ?? null,
  created: item.criadoEm || "",
})

/** Validação rápida no navegador para não gastar upload com arquivo que o backend recusaria. */
export function validateReferenceFiles(files) {
  const accepted = []
  const rejected = []
  const list = Array.from(files || [])
  list.forEach((file) => {
    if (!REFERENCE_LIMITS.types.includes(file.type)) {
      rejected.push({ name: file.name, reason: "Formato não suportado (use JPG, PNG, WebP ou GIF)." })
    } else if (file.size > REFERENCE_LIMITS.maxBytes) {
      rejected.push({ name: file.name, reason: "O arquivo excede o limite de 10 MB." })
    } else if (accepted.length >= REFERENCE_LIMITS.maxFiles) {
      rejected.push({ name: file.name, reason: `Máximo de ${REFERENCE_LIMITS.maxFiles} imagens por envio.` })
    } else {
      accepted.push(file)
    }
  })
  return { accepted, rejected }
}

export default class ApiReferenceRepository {
  constructor(token) {
    this.token = token
  }

  async list(projectId, signal) {
    const items = await apiRequest(`/api/v1/projetos/${encodeURIComponent(projectId)}/imagens`, {
      token: this.token,
      signal,
    })
    return items.map(fromApiReference)
  }

  /** Envia vários arquivos de uma vez. Retorna { sent: [...], failed: [{ name, reason }] }. */
  async upload(projectId, files) {
    const body = new FormData()
    files.forEach((file) => body.append("arquivos", file, file.name))
    const result = await apiRequest(`/api/v1/projetos/${encodeURIComponent(projectId)}/imagens/lote`, {
      token: this.token,
      method: "POST",
      body,
    })
    return {
      sent: (result?.enviadas || []).map(fromApiReference),
      failed: (result?.falhas || []).map((item) => ({ name: item.arquivo, reason: item.motivo })),
    }
  }

  remove(id) {
    return apiRequest(`/api/v1/imagens/${encodeURIComponent(id)}`, { token: this.token, method: "DELETE" })
  }

  download(reference) {
    return apiDownload(`/api/v1/imagens/${encodeURIComponent(reference.id)}/download`, {
      token: this.token,
      fallbackName: `${reference.name}${reference.format ? `.${reference.format}` : ""}`,
    })
  }
}
