import { useState } from "react"
import { Botao, BotaoIcone } from "@/shared/ui/controles/index.jsx"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import usePainelFlutuanteFinanceiro from "../viewmodel/usePainelFlutuanteFinanceiro.js"
import styles from "../view/FinanceiroView.module.css"
import popoverStyles from "@/shared/ui/menu-acoes/MenuAcoes.module.css"

export default function SeletorMes({ value, onChange }) {
  const { id, root, open, toggle, close, popupProps } =
    usePainelFlutuanteFinanceiro()
  const [year, setYear] = useState(Number(value.slice(0, 4)))
  const monthLabel = new Date(`${value}-01T12:00:00`).toLocaleDateString(
    "pt-BR",
    {
      month: "long",
      year: "numeric",
    },
  )
  const choose = (month) => {
    onChange(month)
    close()
  }
  return (
    <div ref={root} className={styles.monthField}>
      <Botao
        size="small"
        variant="neutral"
        className={styles.monthTrigger}
        aria-label={`${monthLabel}, selecionar mês`}
        aria-expanded={open}
        aria-controls={id}
        aria-haspopup="dialog"
        iconEnd={<CalendarDays className={styles.icon} />}
        onClick={() => {
          if (!open) setYear(Number(value.slice(0, 4)))
          toggle()
        }}
      >
        {monthLabel}
      </Botao>
      <div
        {...popupProps}
        role="dialog"
        aria-label="Selecionar mês"
        className={popoverStyles.popover}
      >
        <div className={styles.pickerHeading}>
          <BotaoIcone
            size="small"
            variant="neutral"
            aria-label="Ano anterior"
            icon={<ChevronLeft className={styles.icon} />}
            onClick={() => setYear(year - 1)}
          />
          <strong>{year}</strong>
          <BotaoIcone
            size="small"
            variant="neutral"
            aria-label="Próximo ano"
            icon={<ChevronRight className={styles.icon} />}
            onClick={() => setYear(year + 1)}
          />
        </div>
        <div className={styles.monthGrid}>
          {Array.from({ length: 12 }, (_, index) => {
            const month = `${year}-${String(index + 1).padStart(2, "0")}`
            return (
              <Botao
                size="small"
                key={month}
                variant={value === month ? "primary" : "neutral"}
                aria-pressed={value === month}
                onClick={() => choose(month)}
              >
                {new Date(year, index, 1)
                  .toLocaleDateString("pt-BR", { month: "short" })
                  .replace(".", "")}
              </Botao>
            )
          })}
        </div>
        <Botao
          size="small"
          variant="neutral"
          onClick={() =>
            choose(new Date().toLocaleDateString("en-CA").slice(0, 7))
          }
        >
          Mês atual
        </Botao>
      </div>
    </div>
  )
}
