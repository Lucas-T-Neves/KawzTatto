import comum from "../controles/Controles.module.css"
import BotaoIcone from "../botao-icone/BotaoIcone.jsx"
import { X } from "lucide-react"
import { useId, useLayoutEffect, useRef } from "react"
import { classes } from "../controles/classes.js"
import styles from "./Modal.module.css"

export default function Modal({
  isOpen,
  onClose,
  title,
  headerContent,
  children,
  footer,
  size = "medium",
  className,
  lockBodyScroll = false,
}) {
  const dialog = useRef(null)
  const titleId = useId()
  useLayoutEffect(() => {
    const element = dialog.current
    if (isOpen && element && !element.open) element.showModal()
    if (!isOpen && element?.open) element.close()
  }, [isOpen])
  useLayoutEffect(
    () => () => {
      if (dialog.current?.open) dialog.current.close()
    },
    [],
  )
  return (
    <dialog
      ref={dialog}
      className={classes(styles.dialog, styles[`modal${size}`])}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : "Detalhes"}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {isOpen && (
        <section className={classes(styles.modalPanel, className)}>
          <div
            className={classes(
              styles.modalHeader,
              headerContent && styles.modalHeaderWithContent,
            )}
          >
            <div className={styles.modalHeaderMain}>
              <div
                id={titleId}
                role="heading"
                aria-level={2}
                className={styles.modalTitle}
              >
                {title}
              </div>
              <BotaoIcone
                variant="subtle"
                size="small"
                aria-label="Fechar janela"
                onClick={onClose}
                icon={<X className={comum.controlIcon} />}
              />
            </div>
            {headerContent && (
              <div className={styles.modalHeaderContent}>{headerContent}</div>
            )}
          </div>
          <div
            className={classes(
              styles.modalBody,
              lockBodyScroll && styles.modalBodyLocked,
            )}
          >
            {children}
          </div>
          {footer && <div className={styles.modalFooter}>{footer}</div>}
        </section>
      )}
    </dialog>
  )
}
