import { apiRequest } from "../../../shared/model/http.js"

const supportedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"]
export const projectImageAccept = supportedImageTypes.join(",")

export function validateProjectImage(file) {
  if (file.size === 0) return "O arquivo está vazio. Escolha outra imagem."
  if (file.size > 10 * 1024 * 1024) return "Escolha uma imagem de até 10 MB."
  if (file.type && !supportedImageTypes.includes(file.type)) {
    return "Escolha uma imagem JPG, PNG, WebP ou GIF."
  }
  return ""
}

export class ApiImageRepository {
  list(projectId, token, signal) {
    return apiRequest(`/api/v1/projetos/${encodeURIComponent(projectId)}/imagens`, {
      token,
      signal,
    })
  }

  upload(projectId, file, token) {
    const body = new FormData()
    body.append("arquivo", file)

    return apiRequest(`/api/v1/projetos/${encodeURIComponent(projectId)}/imagens`, {
      method: "POST",
      body,
      token,
    })
  }
}

export const imageRepository = new ApiImageRepository()
