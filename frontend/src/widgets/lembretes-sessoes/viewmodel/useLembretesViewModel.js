import { useEffect, useState } from "react"
import { buscarLembretes } from "../model/buscarLembretes.js"

export default function useLembretesViewModel(token) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    buscarLembretes(token, signal)
      .then(({ alertas }) => {
        if (!Array.isArray(alertas)) throw new Error("Tente novamente em instantes.")
        if (!signal.aborted) setResult({ reminders: alertas })
      })
      .catch((error) => {
        if (!signal.aborted) setResult({ error: error.message })
      })
    return () => controller.abort()
  }, [token, attempt])

  const retry = () => {
    setResult(null)
    setAttempt((previous) => previous + 1)
  }

  return { result, retry }
}
