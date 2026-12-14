import { useEffect, useState } from "react"

export default function useDadosPdfViewModel(repository, recordId) {
  const [fields, setFields] = useState(recordId ? null : {})
  const [record, setRecord] = useState(null)
  const [error, setError] = useState("")
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!recordId) return
    const controller = new AbortController()
    const { signal } = controller
    repository.get(recordId, signal).then((item) => {
      if (signal.aborted) return
      setRecord(item)
      setFields({
        dataNascimento: item.dataNascimento,
        ocupacao: item.ocupacao,
        rg: item.rg,
        endereco: item.endereco,
        whatsapp: item.whatsapp == null ? "" : String(item.whatsapp),
      })
    }).catch((failure) => {
      if (!signal.aborted) setError(failure.message)
    })
    return () => controller.abort()
  }, [recordId, repository, version])

  const retry = () => {
    setError("")
    setVersion((current) => current + 1)
  }
  const field = (name) => ({
    value: fields?.[name] ?? "",
    onChange: (value) => setFields((current) => ({ ...current, [name]: value })),
  })
  const data = () => ({
    dataNascimento: fields.dataNascimento || null,
    ocupacao: fields.ocupacao?.trim() || "",
    rg: fields.rg?.trim() || "",
    endereco: fields.endereco?.trim() || "",
    whatsapp: fields.whatsapp ? fields.whatsapp === "true" : null,
  })
  return { field, data, record, error, retry, loading: !fields }
}
