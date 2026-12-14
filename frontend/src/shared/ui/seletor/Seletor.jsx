import comum from "../controles/Controles.module.css"
import Botao from "../botao/Botao.jsx"
import { ChevronDown } from "lucide-react"
import usePosicaoFlutuante from "@/shared/hooks/usePosicaoFlutuante.js"
import { classes } from "../controles/classes.js"
import styles from "./Seletor.module.css"

export default function Seletor({
  label,
  description,
  options = [],
  value = "",
  onChange,
  placeholder = "Selecione",
  disabled,
  className,
}) {
  const { id, root, popup, open, toggle, close, popupProps } =
    usePosicaoFlutuante({ matchTriggerWidth: true })
  const current = options.find((option) => option.value === value)
  const show = () => {
    if (disabled) return
    if (open) {
      close()
      return
    }
    toggle()
    requestAnimationFrame(() =>
      popup.current?.querySelector('[aria-selected="true"]')?.focus(),
    )
  }
  return (
    <div
      ref={root}
      className={classes(
        comum.fieldRoot,
        disabled && comum.fieldDisabled,
        className,
      )}
    >
      <div className={comum.fieldStack}>
        {label && (
          <span id={`${id}-label`} className={comum.label}>
            {label}
          </span>
        )}
        <Botao
          variant="neutral"
          className={styles.selectTrigger}
          disabled={disabled}
          role="combobox"
          aria-expanded={open}
          aria-controls={id}
          aria-haspopup="listbox"
          aria-label={label ? undefined : placeholder}
          aria-labelledby={label ? `${id}-label ${id}-value` : undefined}
          aria-describedby={description ? `${id}-description` : undefined}
          iconEnd={<ChevronDown className={comum.controlIcon} />}
          onClick={show}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault()
              if (!open) show()
            }
          }}
        >
          <span id={`${id}-value`}>{current?.label || placeholder}</span>
        </Botao>
        {description && (
          <span id={`${id}-description`} className={comum.description}>
            {description}
          </span>
        )}
      </div>
      <div
        {...popupProps}
        role="listbox"
        aria-label={label || placeholder}
        className={styles.selectPopover}
        onKeyDown={(event) => {
          popupProps.onKeyDown(event)
          const buttons = [
            ...(popup.current?.querySelectorAll('[role="option"]') || []),
          ]
          if (event.key === "Home" || event.key === "End") {
            event.preventDefault()
            buttons[event.key === "Home" ? 0 : buttons.length - 1]?.focus()
          } else if (event.key === "Tab") close()
          else if (event.key.length === 1 && event.key !== " ") {
            const index = options.findIndex((option) =>
              option.label
                .toLocaleLowerCase("pt-BR")
                .startsWith(event.key.toLocaleLowerCase("pt-BR")),
            )
            if (index >= 0) {
              event.preventDefault()
              buttons[index]?.focus()
            }
          }
        }}
      >
        {options.length ? (
          options.map((option) => (
            <Botao
              key={option.value}
              size="small"
              variant="subtle"
              role="option"
              className={styles.selectOption}
              aria-selected={option.value === value}
              onClick={() => {
                onChange(option.value)
                close()
              }}
            >
              {option.label}
            </Botao>
          ))
        ) : (
          <span className={comum.description}>Nenhuma opção disponível.</span>
        )}
      </div>
    </div>
  )
}
