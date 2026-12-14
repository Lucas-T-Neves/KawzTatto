export const isRequired = (value) => String(value || "").trim()

export const isNonNegativeNumber = (value) => {
  if (value === "" || value == null) return false
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0
}

export const isPositiveInteger = (value) => {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0
}
