import { useState } from "react"
import { tabs, panels, valoresVinculados } from "../model/detalhesProjetoModel.js"

export default function useDetalhesProjetoViewModel({
  onAdd,
  fields,
  project,
  statusText,
  clientName,
}) {
  const [tab, setTab] = useState("Dados")
  const current = tabs[tab]
  const labels = new Map(fields)
  const values = { ...project, status: statusText, clientId: clientName }

  function adicionar(tipo) {
    onAdd(tipo, valoresVinculados(project, tipo))
  }

  return { adicionar, tab, setTab, current, labels, values, tabs, panels }
}
