import { useCallback, useEffect, useMemo, useState } from "react"
import ApiAnamneseRepository from "../model/ApiAnamneseRepository.js"

/**
 * Anamneses de um projeto (todas as sessões numa consulta só).
 * listState: idle | loading | success | error.
 * busy[id]: "generating" | "downloading". rowErrors[id]: último erro daquela anamnese.
 */
export default function useProjectAnamnesesViewModel(token, projectId, repository) {
  const repo = useMemo(() => repository || (token ? new ApiAnamneseRepository(token) : null), [repository, token])
  const [items, setItems] = useState([])
  const [listState, setListState] = useState("idle")
  const [loadError, setLoadError] = useState("")
  const [busy, setBusy] = useState({})
  const [rowErrors, setRowErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState("")
  const [version, setVersion] = useState(0)
  const reload = useCallback(() => setVersion((value) => value + 1), [])

  useEffect(() => {
    if (!repo || !projectId) {
      setItems([])
      setListState("idle")
      return
    }
    const controller = new AbortController()
    setListState("loading")
    setLoadError("")
    repo
      .listByProject(projectId, controller.signal)
      .then((result) => {
        setItems(result)
        setListState("success")
      })
      .catch((failure) => {
        if (failure.name === "AbortError") return
        setListState("error")
        setLoadError(failure.message)
      })
    return () => controller.abort()
  }, [repo, projectId, version])

  const mark = (id, state) => setBusy((previous) => ({ ...previous, [id]: state }))
  const setRowError = (id, message) => setRowErrors((previous) => ({ ...previous, [id]: message }))

  const generate = async (id) => {
    mark(id, "generating")
    setRowError(id, "")
    try {
      await repo.generatePdf(id)
    } catch (failure) {
      setRowError(id, failure.message)
    } finally {
      mark(id, "")
      reload()
    }
  }

  const download = async (id) => {
    mark(id, "downloading")
    setRowError(id, "")
    try {
      await repo.download(id)
    } catch (failure) {
      setRowError(id, failure.message)
    } finally {
      mark(id, "")
    }
  }

  /** Cria a anamnese da sessão e já pede o PDF. Se só a geração falhar, a anamnese fica "pending" com retry. */
  const create = async (form) => {
    setSaving(true)
    setFormError("")
    let created
    try {
      created = await repo.create(form)
    } catch (failure) {
      setFormError(failure.message)
      setSaving(false)
      return false
    }
    try {
      await repo.generatePdf(created.id)
    } catch (failure) {
      setRowError(String(created.id), failure.message)
    }
    setSaving(false)
    reload()
    return true
  }

  return { items, listState, loadError, busy, rowErrors, saving, formError, setFormError, reload, generate, download, create }
}
