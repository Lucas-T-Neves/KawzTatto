import { useState } from "react"
import { autenticarUsuario } from "@/features/autenticar-usuario/index.js"
import { validarAcesso } from "../model/acessoModel.js"

export default function useAcessoViewModel(onEnter) {
  const [mode, setMode] = useState("login")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const changeMode = () => {
    setMode(mode === "login" ? "register" : "login")
    setError("")
    setPassword("")
  }
  const submit = async () => {
    if (submitting) return
    setError("")
    const dados = { mode, name, email, password }
    const mensagem = validarAcesso(dados)
    if (mensagem) return setError(mensagem)
    setSubmitting(true)
    try {
      onEnter(await autenticarUsuario(dados))
      setPassword("")
    } catch (failure) {
      setError(failure.message || "Não foi possível concluir o acesso.")
    } finally {
      setSubmitting(false)
    }
  }
  return {
    mode,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    submitting,
    error,
    changeMode,
    submit,
  }
}
