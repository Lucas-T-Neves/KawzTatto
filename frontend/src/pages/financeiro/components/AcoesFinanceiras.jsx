import { ArrowDownLeft, ArrowUpRight } from "lucide-react"
import MenuAcoes from "@/shared/ui/menu-acoes/MenuAcoes.jsx"

export default function AcoesFinanceiras({ onCreate, disabled = false }) {
  return (
    <MenuAcoes
      label="Adicionar registro financeiro"
      title="Adicionar registro"
      disabled={disabled}
      options={[
        {
          text: "Registrar pagamento",
          Icon: ArrowDownLeft,
          onSelect: () => onCreate("Receita"),
        },
        {
          text: "Registrar gasto",
          Icon: ArrowUpRight,
          onSelect: () => onCreate("Despesa"),
        },
      ]}
    />
  )
}
