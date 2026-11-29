// Itens de saúde (booleanos do SaudeInput do backend) exibidos como checklist.
export const HEALTH_ITEMS = [
  ["alergia", "Alergia"],
  ["diabetes", "Diabetes"],
  ["hipertensao", "Hipertensão"],
  ["cardiopatia", "Cardiopatia"],
  ["marcapasso", "Marcapasso"],
  ["anemia", "Anemia"],
  ["hemofilia", "Hemofilia"],
  ["queloide", "Queloide"],
  ["convulsoes", "Convulsões"],
  ["cancer", "Câncer"],
  ["gestante", "Gestante"],
  ["amamentando", "Amamentando"],
]

export const emptyAnamneseForm = (defaults = {}) => ({
  sessionId: "",
  name: "",
  birthDate: "",
  occupation: "",
  phone: "",
  whatsapp: true,
  address: "",
  rg: "",
  cpf: "",
  notes: "",
  health: {},
  healthKeys: HEALTH_ITEMS.map(([key]) => key),
  ...defaults,
})

export function formatSessionLabel(dateTime) {
  if (!dateTime) return "Sessão"
  const date = new Date(dateTime)
  if (Number.isNaN(date.getTime())) return "Sessão"
  return `Sessão de ${date.toLocaleDateString("pt-BR")} ${date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`
}
