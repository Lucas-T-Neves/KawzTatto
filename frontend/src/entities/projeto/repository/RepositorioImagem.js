import { axiosRequest, createAxiosRequest } from "@/shared/api/clienteHttp.js"

const supportedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"]
const projectImageFormats = "JPG, PNG, WebP ou GIF"
const mismatchedFormatDetail = "O conteúdo do arquivo não corresponde ao formato informado"
export const formatosImagemProjeto = supportedImageTypes.join(",")
export const orientacaoImagemProjeto = `${projectImageFormats} de até 10 MB.`

export function validarImagemProjeto(file) {
  if (file.size === 0) return "O arquivo está vazio. Escolha outra imagem."
  if (file.size > 10 * 1024 * 1024) return "Escolha uma imagem de até 10 MB."
  if (file.type && !supportedImageTypes.includes(file.type)) {
    return `Escolha uma imagem ${projectImageFormats}.`
  }
  return ""
}

export class RepositorioImagem {
  constructor(client) {
    this.request = client ? createAxiosRequest(client) : axiosRequest
  }

  async list(projectId, token, signal) {
    const images = await this.request(`/api/v1/projetos/${encodeURIComponent(projectId)}/imagens`, {
      token,
      signal,
    })
    if (!Array.isArray(images)) throw new Error("Não foi possível carregar as referências. Tente novamente.")
    return images
  }

  async upload(projectId, file, token) {
    const data = new FormData()
    data.append("arquivo", file)

    const image = await this.request(`/api/v1/projetos/${encodeURIComponent(projectId)}/imagens`, {
      method: "POST",
      data,
      token,
    }).catch((error) => {
      if (error.status === 422 && error.message === mismatchedFormatDetail) {
        error.message = `A imagem não está no formato indicado. Abra a imagem em um editor e salve uma nova cópia em ${projectImageFormats}.`
      }
      throw error
    })
    if (!image?.id || !image.url) {
      throw new Error("Não foi possível confirmar o envio. Confira as referências antes de tentar novamente.")
    }
    return image
  }
}

export const repositorioImagem = new RepositorioImagem()
