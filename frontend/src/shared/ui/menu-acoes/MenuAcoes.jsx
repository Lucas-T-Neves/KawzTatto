import { Plus } from "lucide-react"
import usePosicaoFlutuante from "@/shared/hooks/usePosicaoFlutuante.js"
import { Botao, BotaoIcone } from "../controles/index.jsx"
import styles from "./MenuAcoes.module.css"

export default function MenuAcoes({ label, title, options, disabled = false, className = "", variant }) {
  const { id, root, open, toggle, close, popupProps } = usePosicaoFlutuante()

  return (
    <div ref={root}>
      <BotaoIcone
        className={`${styles.addButton} ${className}`}
        variant={variant}
        aria-label={label}
        title={label}
        disabled={disabled}
        aria-expanded={open}
        aria-controls={disabled ? undefined : id}
        aria-haspopup="dialog"
        icon={<Plus className={styles.icon} />}
        onClick={toggle}
      />
      {!disabled && (
        <div {...popupProps} role="dialog" aria-label={title} className={styles.popover}>
          <strong className={styles.popoverTitle}>{title}</strong>
          {options.map(({ text, Icon, onSelect }) => (
            <Botao
              key={text}
              size="small"
              variant="neutral"
              iconStart={<Icon className={styles.icon} />}
              onClick={() => {
                close()
                onSelect()
              }}
            >
              {text}
            </Botao>
          ))}
        </div>
      )}
    </div>
  )
}
