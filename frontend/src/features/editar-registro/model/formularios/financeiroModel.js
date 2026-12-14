import { isRequired, isNonNegativeNumber } from "../validadores.js"

const campos = [
  ["name", "Descrição"],
  ["projectId", "Projeto", "Projetos"],
  ["sessionId", "Sessão (opcional)", "Agenda"],
  ["kind", "Movimentação", ["Receita", "Despesa"]],
  [
    "type",
    "Tipo de receita",
    ["Sinal", "Pagamento de sessão", "Pagamento final", "Outro"],
  ],
  ["value", "Valor", "number"],
  ["date", "Data", "date"],
  ["method", "Forma de pagamento", ["Pix", "Dinheiro", "Cartão", "Outro"]],
  ["status", "Status", ["Pago", "Pendente", "Cancelado"]],
  ["notes", "Observações", "textarea"],
]

function etapas(form) {
  return form.kind === "Despesa"
    ? [
        {
          id: "contextoDespesa",
          title: "Contexto",
          fields: ["projectId", "name"],
        },
        { id: "valorData", title: "Valor e data", fields: ["value", "date"] },
        { id: "observacoes", title: "Observações", fields: ["notes"] },
      ]
    : [
        {
          id: "contextoReceita",
          title: "Contexto",
          fields: ["projectId", "type", "status"],
        },
        {
          id: "pagamento",
          title: "Pagamento",
          fields: ["value", "date", "method"],
        },
        { id: "observacoes", title: "Observações", fields: ["notes"] },
      ]
}

const validacoes = {
  contextoReceita: (form) => ({
    ...(form.projectId
      ? {}
      : { projectId: "Selecione o projeto da movimentação." }),
    ...(isRequired(form.status)
      ? {}
      : { status: "Informe o status da movimentação." }),
  }),
  contextoDespesa: (form) => ({
    ...(form.projectId
      ? {}
      : { projectId: "Selecione o projeto da movimentação." }),
  }),
  valorData: (form) => ({
    ...(isNonNegativeNumber(form.value)
      ? {}
      : { value: "Informe um valor válido." }),
    ...(form.date ? {} : { date: "Informe a data da movimentação." }),
  }),
  pagamento: (form) => ({
    ...(isNonNegativeNumber(form.value)
      ? {}
      : { value: "Informe um valor válido." }),
    ...(form.date ? {} : { date: "Informe a data da movimentação." }),
  }),
}

export default { campos, etapas, validacoes }
