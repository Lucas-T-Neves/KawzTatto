import { useEffect, useState } from "react"
import { getConversationUrl } from "../model/conversationGateway.js"

export default function useConversationViewModel(client, token, onFeedback) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const clientId = client?.id
  const phone = client?.phone
  const savedLink = client?.linkConversa

  useEffect(() => {
    if (!clientId || !token) return
    const controller = new AbortController()
    const { signal } = controller
    const context = { clientId, token, phone, savedLink, attempt }
    getConversationUrl(clientId, token, signal)
      .then((url) => {
        if (!signal.aborted) setResult({ ...context, url })
      })
      .catch((error) => {
        if (!signal.aborted) setResult({ ...context, error: error.message })
      })
    return () => controller.abort()
  }, [clientId, token, phone, savedLink, attempt])

  const current = result?.clientId === clientId && result?.token === token &&
    result?.phone === phone && result?.savedLink === savedLink && result?.attempt === attempt
    ? result
    : null

  const feedback = () => {
    if (current?.error) {
      onFeedback(current.error)
      setAttempt((value) => value + 1)
    } else {
      onFeedback("Cadastre um telefone com DDD para abrir a conversa no WhatsApp.")
    }
  }

  return { url: current?.url, busy: Boolean(clientId && token && !current), feedback }
}
