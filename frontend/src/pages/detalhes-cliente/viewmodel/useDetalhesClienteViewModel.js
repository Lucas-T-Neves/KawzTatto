import { useState } from "react"
import {
  personalFields,
  preferenceFields,
  panels,
  valoresVinculados,
} from "../model/detalhesClienteModel.js"

export default function useDetalhesClienteViewModel({ client, onAdd, fields }) {
  const [tab, setTab] = useState("Dados")
  const preferences = tab === "Preferências"
  const labels = new Map(fields)

  function adicionar(tipo) {
    onAdd(tipo, valoresVinculados(client, tipo))
  }

  return {
    adicionar,
    tab,
    setTab,
    preferences,
    labels,
    panels,
    personalFields,
    preferenceFields,
  }
}
