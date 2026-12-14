import { useEffect, useMemo, useState } from "react"
import { RepositorioAnamnese } from "@/entities/anamnese/index.js"
import { preencherDadosIniciais } from "../model/preencherDadosIniciais.js"

export default function useAnamnesesProjetoViewModel(projectId, clientId, token, professional, modalOpen) {
  const repository = useMemo(() => new RepositorioAnamnese(token), [token])
  const [list, setList] = useState(null)
  const [loadError, setLoadError] = useState("")
  const [version, setVersion] = useState(0)
  const [formOptions, setFormOptions] = useState(null)
  const [formLoadError, setFormLoadError] = useState("")
  const [formVersion, setFormVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    repository.list(projectId, signal)
      .then((items) => { if (!signal.aborted) setList(items) })
      .catch((error) => { if (!signal.aborted) setLoadError(error.message) })
    return () => controller.abort()
  }, [projectId, repository, version])

  useEffect(() => {
    if (!modalOpen) return
    const controller = new AbortController()
    const { signal } = controller
    Promise.all([
      repository.listSessions(projectId, signal),
      clientId ? repository.getClient(clientId, signal) : null,
    ]).then(([sessions, client]) => {
      if (!signal.aborted) setFormOptions({ sessions, client })
    }).catch((error) => {
      if (!signal.aborted) setFormLoadError(error.message)
    })
    return () => controller.abort()
  }, [modalOpen, formVersion, projectId, clientId, repository])

  const retryList = () => {
    setLoadError("")
    setVersion((value) => value + 1)
  }

  const resetForm = () => {
    setFormOptions(null)
    setFormLoadError("")
    setActionError("")
    setFormVersion((value) => value + 1)
  }

  const updateRow = (id, patch) => {
    setList((items) => items.map((item) => item.id === id ? { ...item, ...patch } : item))
  }

  const createRecord = async (session, fields) => {
    const record = await repository.create(session.id, {
      ...preencherDadosIniciais(formOptions.client, session, professional),
      ...fields,
    })
    setList((items) => [{
      ...record,
      titulo: `Anamnese · ${record.nome || formOptions?.client?.nome || "Cliente"}`,
      sessaoDataHorario: session.dataHorario,
    }, ...items])
    return record
  }

  const savePdf = async (id, signed) => {
    const pdf = await repository.download(id, signed)
    const url = URL.createObjectURL(pdf)
    const link = document.createElement("a")
    link.href = url
    link.download = `anamnese-${id}${signed ? "-assinada" : ""}.pdf`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const act = async (operation) => {
    if (busy) return
    setBusy(true)
    setActionError("")
    try {
      await operation()
      return true
    } catch (error) {
      setActionError(error.message)
    } finally {
      setBusy(false)
    }
  }

  const generateAndDownload = (session, record, data) => act(async () => {
    const target = record ?? await createRecord(session, data)
    try {
      updateRow(target.id, await repository.generate(target.id))
    } catch (error) {
      const guidance = error.status >= 500 ? "Tente novamente em instantes." : error.message
      throw new Error(`Não foi possível gerar o PDF da anamnese. ${guidance}`, { cause: error })
    }
    try {
      await savePdf(target.id, false)
    } catch (error) {
      throw new Error(`Não foi possível baixar o PDF da anamnese. ${error.message}`, { cause: error })
    }
  })
  const uploadSigned = (session, record, file) => act(async () => {
    if (file.size === 0 || !/\.pdf$/i.test(file.name) || (file.type && file.type !== "application/pdf")) {
      throw new Error("Selecione um arquivo PDF válido.")
    }
    if (file.size > 10 * 1024 * 1024) throw new Error("Escolha um PDF de até 10 MB.")
    const target = record ?? await createRecord(session)
    const pdf = file.type ? file : new File([file], file.name, { type: "application/pdf" })
    updateRow(target.id, await repository.uploadSigned(target.id, pdf))
  })
  const download = (id, signed) => act(() => savePdf(id, signed))

  return {
    list, loadError, retryList, formOptions, formLoadError, resetForm, repository,
    busy, actionError, clearActionError: () => setActionError(""), generateAndDownload, uploadSigned, download,
  }
}
