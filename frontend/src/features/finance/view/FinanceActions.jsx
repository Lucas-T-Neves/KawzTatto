import { ArrowDownLeft, ArrowUpRight } from "lucide-react"
import AddActionMenu from "../../../ui/AddActionMenu.jsx"

export default function FinanceActions({ onCreate, disabled = false }) {
  return (
    <AddActionMenu
      label="Adicionar registro financeiro"
      title="Adicionar registro"
      disabled={disabled}
      options={[
        { text: "Registrar pagamento", Icon: ArrowDownLeft, onSelect: () => onCreate("Receita") },
        { text: "Registrar gasto", Icon: ArrowUpRight, onSelect: () => onCreate("Despesa") },
      ]}
    />
  )
}
