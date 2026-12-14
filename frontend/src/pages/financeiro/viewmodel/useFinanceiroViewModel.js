import { useMemo } from "react"
import { montarPainelFinanceiro } from "../model/financeiroModel.js"

export default function useFinanceiroViewModel(
  transactions,
  clients,
  projects,
  period,
) {
  const today = new Date().toLocaleDateString("en-CA")
  return useMemo(
    () =>
      montarPainelFinanceiro(transactions, clients, projects, period, today),
    [transactions, clients, projects, period, today],
  )
}
