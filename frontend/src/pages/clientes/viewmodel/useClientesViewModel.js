import { useState } from "react"
import { filtrarClientes } from "../model/clientesModel.js"

export default function useClientesViewModel(dados, getStatus) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("Todos")
  return {
    query,
    setQuery,
    filter,
    setFilter,
    opcoes: ["Todos", "Interessado", "Cliente"],
    entries: filtrarClientes(dados.clients, query, filter, getStatus),
  }
}
