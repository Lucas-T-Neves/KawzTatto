import { axiosRequest } from "../../../shared/model/axiosRequest.js"

export async function getConversationUrl(clientId, token, signal, request = axiosRequest) {
  const conversation = await request(`/api/v1/clientes/${encodeURIComponent(clientId)}/conversa`, {
    token,
    signal,
  })
  if (conversation?.status === "NAO_CONFIGURADA") return ""
  if (typeof conversation?.url !== "string" || !conversation.url.trim()) {
    throw new Error("Não foi possível obter o link da conversa. Tente novamente.")
  }

  const value = conversation.url.trim()
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`)
    if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password) return url.href
  } catch {
    // A malformed saved link cannot be opened.
  }
  throw new Error("O link da conversa é inválido. Confira o telefone cadastrado.")
}
