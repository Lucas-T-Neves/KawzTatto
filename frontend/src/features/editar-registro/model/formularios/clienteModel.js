import { isRequired } from "../validadores.js"

export const clientPersonalFields = [
  "name",
  "phone",
  "instagram",
  "channel",
  "folder",
]
export const clientPreferenceFields = [
  "music",
  "food",
  "style",
  "habits",
  "notes",
]

const campos = [
  ["name", "Nome completo"],
  ["phone", "Telefone / WhatsApp", "tel"],
  ["instagram", "Instagram"],
  ["status", "Status", ["Interessado", "Cliente"]],
  [
    "channel",
    "Canal de aquisição",
    ["Indicação", "Instagram", "Anúncio", "Outro"],
  ],
  ["folder", "Link da pasta de referências", "url"],
  ["notes", "Observações gerais", "textarea"],
  ["music", "Música favorita"],
  ["food", "Comida favorita"],
  ["style", "Estilo preferido"],
  ["habits", "Hábitos"],
]

const etapas = [
  {
    id: "dados-pessoais",
    title: "Dados pessoais",
    fields: clientPersonalFields,
  },
  { id: "preferencias", title: "Preferências", fields: clientPreferenceFields },
]

const validacoes = {
  "dados-pessoais": (form) => ({
    ...(isRequired(form.name) ? {} : { name: "Informe o nome do cliente." }),
  }),
}

export default {
  campos,
  etapas,
  validacoes,
  secoes: {
    "Dados pessoais": "dados-pessoais",
    Preferências: "preferencias",
  },
}
