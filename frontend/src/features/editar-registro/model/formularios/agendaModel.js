import { isRequired } from "../validadores.js"

const campos = [
  ["name", "Título da atividade"],
  ["projectId", "Projeto", "Projetos"],
  ["clientId", "Cliente", "Clientes"],
  ["date", "Data", "date"],
  ["start", "Início", "time"],
  ["end", "Término", "time"],
  ["location", "Local", ["Mauá", "Vila Mariana"]],
  [
    "status",
    "Status",
    ["A confirmar", "Confirmada", "Realizada", "Remarcada", "Cancelada"],
  ],
  ["notes", "Tarefas prévias / observações", "textarea"],
]

function etapas(form) {
  return form.kind === "Sessão"
    ? [
        {
          id: "vinculacao",
          title: "Vinculação",
          fields: ["projectId", "clientId", "name"],
        },
        {
          id: "agendamento",
          title: "Agendamento",
          fields: ["date", "start", "end", "location", "status"],
        },
        { id: "observacoes", title: "Observações", fields: ["notes"] },
      ]
    : [
        { id: "basicos", title: "Dados básicos", fields: ["kind", "name"] },
        { id: "agenda", title: "Agenda", fields: ["date", "start", "end"] },
        { id: "observacoes", title: "Observações", fields: ["notes"] },
      ]
}

const validacoes = {
  vinculacao: (form) => ({
    ...(form.projectId ? {} : { projectId: "Vincule a sessão a um projeto." }),
    ...(form.clientId ? {} : { clientId: "Selecione o cliente da sessão." }),
    ...(isRequired(form.name) ? {} : { name: "Informe o nome da sessão." }),
  }),
  agendamento: (form) => ({
    ...(form.date ? {} : { date: "Informe a data da sessão." }),
    ...(form.start ? {} : { start: "Informe o início da sessão." }),
  }),
  basicos: (form) => ({
    ...(isRequired(form.name)
      ? {}
      : { name: "Informe o título da atividade." }),
    ...(isRequired(form.kind) ? {} : { kind: "Informe o tipo da atividade." }),
  }),
}

export default { campos, etapas, validacoes }
