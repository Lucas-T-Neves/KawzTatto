import botao from "../botao/Botao.module.css"
import { classes } from "../controles/classes.js"
import styles from "./BotaoIcone.module.css"

export default function BotaoIcone({
  icon,
  variant = "primary",
  size = "medium",
  className,
  type = "button",
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      data-ui="icon-button"
      data-variant={variant}
      className={classes(
        botao.button,
        styles.iconButton,
        botao[variant],
        size === "small" ? styles.iconSmall : styles.iconMedium,
        className,
      )}
    >
      {icon}
    </button>
  )
}
