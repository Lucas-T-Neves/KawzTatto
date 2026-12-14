import { useState } from "react"
import { obterEtapas, etapaDaSecao, validarFormulario, validarEtapa } from "../model/configuracaoFormulario.js"
import { valoresIniciais } from "../model/valoresIniciais.js"
import { fields } from "../model/camposCadastro.js"

export default function useEditorRegistroViewModel({ editor, setEditor, operacoes, apiClientPage, find, limparImagem }) {
  const [form, setForm] = useState({ id: "", name: "" })
  const [stepIndex, setStepIndex] = useState(0)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState("")
  const editorSteps = editor ? obterEtapas(editor, form) : []
  const activeStep = editorSteps[stepIndex] || null
  const operacao = operacoes[editor]
  const savingInEditor = Boolean(operacao?.saving)

  function abrir(key, entry, defaults = {}, options = {}) {
    setEditor(key)
    limparImagem()
    setError("")
    setFieldErrors({})
    const nextForm = entry || valoresIniciais(key, defaults, apiClientPage)
    setForm(nextForm)
    const steps = obterEtapas(key, nextForm)
    const preferredStep = options.stepId || etapaDaSecao(key, options.section, nextForm)
    const preferredIndex = steps.findIndex((step) => step.id === preferredStep)
    setStepIndex(preferredIndex >= 0 ? preferredIndex : 0)
  }

  async function salvar() {
    if (!operacao || savingInEditor) return
    const validationErrors = validarFormulario(editor, form)
    setFieldErrors(validationErrors)
    if (Object.keys(validationErrors).length) {
      setError("Corrija os campos obrigatórios para finalizar o cadastro.")
      return
    }
    setError("")
    try {
      await operacao.salvar(form)
      fecharEditor()
    } catch (falha) {
      setError(falha.message)
    }
  }

  const fecharEditor = () => {
    setEditor("")
    limparImagem()
    setFieldErrors({})
    setError("")
  }
  const atualizarCampo = (key, value) => {
    setFieldErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
    setForm((previous) => ({
      ...previous,
      [key]: value,
      ...(key === "projectId" ? {
        clientId: find("Projetos", value)?.clientId || previous.clientId,
        sessionId: "",
      } : {}),
    }))
  }
  const avancarEtapa = () => {
    if (!activeStep) return
    const errors = validarEtapa(editor, form, activeStep.id)
    setFieldErrors(errors)
    if (Object.keys(errors).length) {
      setError("Corrija os campos obrigatórios desta etapa para avançar.")
      return
    }
    setError("")
    setStepIndex((current) => Math.min(current + 1, editorSteps.length - 1))
  }
  const voltarEtapa = () => {
    setError("")
    setStepIndex((current) => Math.max(current - 1, 0))
  }

  return {
    abrir,
    propriedades: {
      editor, form, fields: fields[editor] || [], fieldErrors, editorSteps, stepIndex,
      onFieldChange: atualizarCampo, avancarEtapa, voltarEtapa, save: salvar,
      onClose: fecharEditor, savingInEditor, locked: editor === "Projetos" && savingInEditor,
      error: error || operacao?.error, apiClientPage,
    },
  }
}
