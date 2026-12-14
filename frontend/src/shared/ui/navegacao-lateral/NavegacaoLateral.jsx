import { classes } from "../controles/classes.js"
import styles from "./NavegacaoLateral.module.css"

export default function NavegacaoLateral({ children, footer, className, ...props }) {
  return (
    <nav
      {...props}
      aria-label={props["aria-label"] || "Navegação principal"}
      className={classes(styles.sidebar, className)}
    >
      <div className={styles.sidebarContent}>{children}</div>
      {footer && <div className={styles.sidebarFooter}>{footer}</div>}
    </nav>
  )
}
