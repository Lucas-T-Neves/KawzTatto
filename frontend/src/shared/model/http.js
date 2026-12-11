import axios from "axios"

// Development requests use Vite's same-origin /api/v1 proxy. Production can
// use an API origin (without /api/v1) or a same-origin proxy with "/".
export const apiBaseUrl = import.meta.env?.DEV
  ? ""
  : (import.meta.env?.VITE_API_BASE_URL || "").replace(/\/+$/, "")
export const apiMode = Boolean(import.meta.env?.DEV || import.meta.env?.VITE_API_BASE_URL)

const statusMessages = {
  400: "Confira os dados informados e tente novamente.",
  403: "Você não tem permissão para realizar esta ação.",
  404: "Não encontramos o que você procurava. Atualize a página e tente novamente.",
  408: "A solicitação demorou mais que o esperado. Tente novamente.",
  409: "Esta alteração entra em conflito com um registro existente ou em uso. Confira os dados e tente novamente.",
  413: "O envio excede o tamanho permitido. Reduza o tamanho dos arquivos e tente novamente.",
  415: "O formato enviado não é aceito. Confira os dados ou o tipo do arquivo.",
  422: "Confira os dados informados e tente novamente.",
  429: "Você fez várias solicitações em pouco tempo. Aguarde um pouco e tente novamente.",
  502: "O sistema está temporariamente indisponível. Tente novamente em instantes.",
  503: "O sistema está temporariamente indisponível. Tente novamente em instantes.",
  504: "O sistema demorou para responder. Tente novamente em instantes.",
}

const problemTypeBase = "https://kawz-tattoo-api.local/erros/"
const actionFailed = "Não foi possível concluir esta ação. Tente novamente."

export function messageForStatus(status, problem, token) {
  if (status === 401) {
    return token
      ? "Sua sessão expirou. Entre novamente para continuar."
      : "Não foi possível confirmar seu acesso. Confira seus dados e tente novamente."
  }
  if (status === 422 && problem?.type === problemTypeBase + "regra-violada") {
    const detail = typeof problem.detail === "string" ? problem.detail.trim() : ""
    if (detail) return detail
  }
  if (status === 502 && problem?.type === problemTypeBase + "servico-externo") {
    return "Um serviço necessário para esta ação está indisponível. Tente novamente em instantes."
  }
  return statusMessages[status] || actionFailed
}

function readJson(data) {
  return typeof data === "string" ? JSON.parse(data) : data
}

async function readProblem(data) {
  try {
    return readJson(data instanceof Blob ? await data.text() : data)
  } catch {
    return null
  }
}

export const axiosClient = axios.create({ baseURL: apiBaseUrl })

export function createAxiosRequest(client = axiosClient) {
  return async function axiosRequest(url, { token, headers, responseType = "text", ...config } = {}) {
    let response
    try {
      response = await client.request({
        ...config,
        url,
        responseType,
        transformResponse: [(data) => data],
        headers: {
          Accept: "application/json, application/problem+json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...headers,
          // Leave the multipart boundary to the browser.
          ...(config.data instanceof FormData ? { "Content-Type": false } : {}),
        },
      })
    } catch (failure) {
      if (axios.isCancel(failure) || config.signal?.aborted) {
        // ViewModels use the standard AbortError name to ignore stale requests.
        throw new DOMException("Solicitação cancelada.", "AbortError")
      }
      if (!failure.response) {
        throw new Error("Não foi possível conectar ao sistema. Confira sua conexão e tente novamente.", { cause: failure })
      }
      const { status, data } = failure.response
      const error = new Error(messageForStatus(status, await readProblem(data), token), { cause: failure })
      error.status = status
      throw error
    }

    const { status, data } = response
    if (status === 204) return null
    if (data == null || data === "") {
      if (config.method?.toUpperCase() === "DELETE") return null
      throw new Error(actionFailed)
    }
    if (responseType === "blob") return data
    try {
      return readJson(data)
    } catch (error) {
      throw new Error("Recebemos uma resposta inesperada. Tente novamente.", { cause: error })
    }
  }
}

export const axiosRequest = createAxiosRequest()

export async function apiRequest(path, { method = "GET", body, token, signal } = {}) {
  const hasJsonBody = body !== undefined && !(body instanceof FormData)
  const headers = hasJsonBody ? { "Content-Type": "application/json" } : undefined
  const data = hasJsonBody ? JSON.stringify(body) : body
  return axiosRequest(path, { method, data, token, signal, headers })
}
