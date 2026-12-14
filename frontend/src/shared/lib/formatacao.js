export const hoje = () => new Date().toLocaleDateString("en-CA")
export const formatarMoeda = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
export const numero = (value) => Number(value || 0)
export const formatarData = (value) =>
  value ? new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR") : "—"
