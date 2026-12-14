import { classes } from "../controles/classes.js"
import styles from "./Botao.module.css"

export default function Botao({
  as: Component = "button",
  variant = "primary",
  size = "medium",
  iconStart,
  iconEnd,
  children,
  className,
  type = "button",
  ...props
}) {
  return (
    <Component
      {...props}
      {...(Component === "button" ? { type } : {})}
      data-ui="button"
      data-variant={variant}
      className={classes(
        styles.button,
        styles[variant],
        styles[size],
        className,
      )}
    >
      {iconStart && (
        <span className={styles.iconSlot} aria-hidden="true">
          {iconStart}
        </span>
      )}
      <span className={styles.buttonContent}>{children}</span>
      {iconEnd && (
        <span className={styles.iconSlot} aria-hidden="true">
          {iconEnd}
        </span>
      )}
    </Component>
  )
}
