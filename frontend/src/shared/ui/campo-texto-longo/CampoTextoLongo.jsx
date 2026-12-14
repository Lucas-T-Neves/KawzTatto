import comum from "../controles/Controles.module.css"
import { useId } from "react"
import { classes } from "../controles/classes.js"
import styles from "./CampoTextoLongo.module.css"

export default function CampoTextoLongo({
  value = "",
  onChange,
  label,
  description,
  disabled,
  className,
  id,
  rows = 3,
  ...props
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  const descriptionId = description ? `${inputId}-description` : undefined
  return (
    <div
      className={classes(
        comum.fieldRoot,
        disabled && comum.fieldDisabled,
        className,
      )}
    >
      <div className={comum.fieldStack}>
        {label && (
          <label htmlFor={inputId} className={comum.label}>
            {label}
          </label>
        )}
        <textarea
          {...props}
          id={inputId}
          disabled={disabled}
          rows={rows}
          aria-describedby={props["aria-describedby"] || descriptionId}
          className={styles.textarea}
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
        />
        {description && (
          <span id={descriptionId} className={comum.description}>
            {description}
          </span>
        )}
      </div>
    </div>
  )
}
