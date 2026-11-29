import { useCallback, useEffect, useMemo, useState } from "react"
import ApiReferenceRepository, { validateReferenceFiles } from "../model/ApiReferenceRepository.js"

/**
 * Galeria de referências do projeto.
 * listState: idle | loading | success | error. Upload e exclusão têm estados próprios;
 * `uploadReport` informa, após um upload múltiplo, o que foi enviado e o que falhou.
 */
export default function useProjectReferencesViewModel(token, projectId, repository) {
  const repo = useMemo(() => repository || (token ? new ApiReferenceRepository(token) : null), [repository, token])
  const [items, setItems] = useState([])
  const [listState, setListState] = useState("idle")
  const [loadError, setLoadError] = useState("")
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState("")
  const [uploadReport, setUploadReport] = useState(null)
  const [busy, setBusy] = useState({})
  const [itemErrors, setItemErrors] = useState({})
  const [version, setVersion] = useState(0)
  const reload = useCallback(() => setVersion((value) => value + 1), [])

  useEffect(() => {
    setUploadReport(null)
    setUploadError("")
    if (!repo || !projectId) {
      setItems([])
      setListState("idle")
      return
    }
    const controller = new AbortController()
    setListState("loading")
    setLoadError("")
    repo
      .list(projectId, controller.signal)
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

  const upload = async (files) => {
    const { accepted, rejected } = validateReferenceFiles(files)
    setUploadError("")
    setUploadReport(null)
    if (accepted.length === 0) {
      setUploadReport({ sent: [], failed: rejected })
      return
    }
    setUploading(true)
    try {
      const result = await repo.upload(projectId, accepted)
      setUploadReport({ sent: result.sent, failed: [...rejected, ...result.failed] })
      reload()
    } catch (failure) {
      setUploadError(failure.message)
    } finally {
      setUploading(false)
    }
  }

  const mark = (id, state) => setBusy((previous) => ({ ...previous, [id]: state }))
  const setItemError = (id, message) => setItemErrors((previous) => ({ ...previous, [id]: message }))

  const remove = async (reference) => {
    mark(reference.id, "deleting")
    setItemError(reference.id, "")
    try {
      await repo.remove(reference.id)
      setItems((previous) => previous.filter((item) => item.id !== reference.id))
    } catch (failure) {
      setItemError(reference.id, failure.message)
    } finally {
      mark(reference.id, "")
    }
  }

  const download = async (reference) => {
    mark(reference.id, "downloading")
    setItemError(reference.id, "")
    try {
      await repo.download(reference)
    } catch (failure) {
      setItemError(reference.id, failure.message)
    } finally {
      mark(reference.id, "")
    }
  }

  return {
    items, listState, loadError, uploading, uploadError, uploadReport,
    dismissReport: () => setUploadReport(null),
    busy, itemErrors, reload, upload, remove, download,
  }
}
