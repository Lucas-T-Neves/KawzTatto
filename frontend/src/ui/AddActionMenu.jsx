import { Plus } from "lucide-react"
import useAnchoredPopover from "../shared/viewmodel/useAnchoredPopover.js"
import { Button, IconButton } from "./index.jsx"
import styles from "./AddActionMenu.module.css"

export default function AddActionMenu({ label, title, options, disabled = false, className = "", variant }) {
  const { id, root, open, toggle, close, popupProps } = useAnchoredPopover()

  return (
    <div ref={root}>
      <IconButton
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
            <Button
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
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
