import comum from "../controles/Controles.module.css"
import { useId } from "react"
import { classes } from "../controles/classes.js"
import styles from "./CampoTexto.module.css"

export default function CampoTexto({
  value,
  onChange,
  label,
  description,
  prefix,
  suffix,
  suffixInteractive = false,
  disabled,
  className,
  id,
  type = "text",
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
        <div
          className={styles.controlFrame}
        >
          {prefix && (
            <span className={styles.fieldAdornment} aria-hidden="true">
              {prefix}
            </span>
          )}
          <input
            {...props}
            id={inputId}
            type={type}
            disabled={disabled}
            className={styles.input}
            value={type === "file" ? undefined : (value ?? "")}
            aria-describedby={props["aria-describedby"] || descriptionId}
            onChange={(event) => onChange?.(event.target.value)}
          />
          {suffix && (
            <span
              className={classes(
                styles.fieldAdornment,
                suffixInteractive && styles.fieldAdornmentInteractive,
              )}
              {...(suffixInteractive ? {} : { "aria-hidden": "true" })}
            >
              {suffix}
            </span>
          )}
        </div>
        {description && (
          <span id={descriptionId} className={comum.description}>
            {description}
          </span>
        )}
      </div>
    </div>
  )
}
