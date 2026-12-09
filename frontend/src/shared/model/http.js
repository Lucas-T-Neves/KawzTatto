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

export async function apiRequest(path, { method = "GET", body, token, signal } = {}) {
  const isMultipart = body instanceof FormData
  let response
  let text
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      signal,
      headers: {
        Accept: "application/json, application/problem+json",
        ...(body !== undefined && !isMultipart ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: isMultipart ? body : JSON.stringify(body) } : {}),
    })
    text = await response.text()
  } catch (error) {
    if (error?.name === "AbortError" || signal?.aborted) throw error
    throw new Error("Não foi possível conectar ao sistema. Confira sua conexão e tente novamente.", { cause: error })
  }
  let result = null
  try {
    result = text ? JSON.parse(text) : null
  } catch {
    if (response.ok) throw new Error("Recebemos uma resposta inesperada. Tente novamente.")
  }
  if (!response.ok) {
    const error = new Error(messageForStatus(response.status, result, token))
    error.status = response.status
    throw error
  }
  if (!text && response.status !== 204 && method !== "DELETE") {
    throw new Error(actionFailed)
  }
  return result
}
