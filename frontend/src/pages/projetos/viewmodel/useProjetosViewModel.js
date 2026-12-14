import { useState } from "react"
import { filtrarProjetos } from "../model/projetosModel.js"
import { statusProjetos } from "@/features/editar-registro/index.js"

export default function useProjetosViewModel(dados) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("Todos")
  return {
    query,
    setQuery,
    filter,
    setFilter,
    opcoes: ["Todos", ...statusProjetos],
    entries: filtrarProjetos(dados.projects, query, filter),
  }
}
