const followTypes = [
  "Orçamento",
  "Pré-tatuagem",
  "Pós-tatuagem",
  "Retoque",
  "Nova sessão",
  "Relacionamento",
]

const campos = [
  ["clientId", "Cliente", "Clientes"],
  ["projectId", "Projeto", "Projetos"],
  ["sessionId", "Sessão", "Agenda"],
  ["type", "Tipo", followTypes],
  ["date", "Data prevista", "date"],
  ["status", "Status", ["Pendente", "Realizado", "Adiado", "Cancelado"]],
  ["notes", "Observações / resultado do contato", "textarea"],
]

const etapas = [
  {
    id: "relacionamento",
    title: "Relacionamento",
    fields: ["clientId", "projectId", "sessionId"],
  },
  {
    id: "followup",
    title: "Follow-up",
    fields: ["type", "status", "date"],
  },
  { id: "resultado", title: "Resultado", fields: ["notes"] },
]

const validacoes = {
  relacionamento: (form) => ({
    ...(form.clientId
      ? {}
      : { clientId: "Selecione o cliente do acompanhamento." }),
  }),
  followup: (form) => ({
    ...(form.date ? {} : { date: "Informe a data prevista." }),
  }),
}

export default { campos, etapas, validacoes }
