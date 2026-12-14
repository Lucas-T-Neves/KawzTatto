import {
  isRequired,
  isPositiveInteger,
  isNonNegativeNumber,
} from "../validadores.js"

const campos = [
  ["name", "Orçamento"],
  ["date", "Data", "date"],
  ["projectId", "Projeto", "Projetos"],
  ["clientId", "Cliente", "Clientes"],
  ["status", "Status", ["Rascunho", "Enviado", "Aprovado", "Recusado"]],
  ["total", "Valor total", "number"],
  ["deposit", "Sinal obrigatório", "number"],
  ["estimate", "Sessões estimadas", "number"],
  ["perSession", "Valor estimado por sessão", "number"],
  ["method", "Forma de pagamento", ["Pix", "Dinheiro", "Cartão", "Outro"]],
  ["expires", "Validade", "date"],
  ["accepted", "Proposta aceita", ["Não", "Sim"]],
]

const etapas = [
  {
    id: "vinculos",
    title: "Vínculos",
    fields: ["projectId", "clientId", "name", "status"],
  },
  {
    id: "valores",
    title: "Valores",
    fields: ["total", "deposit", "estimate", "perSession"],
  },
  {
    id: "condicoes",
    title: "Condições",
    fields: ["method", "date", "expires", "accepted"],
  },
]

const validacoes = {
  vinculos: (form) => ({
    ...(form.projectId
      ? {}
      : { projectId: "Selecione o projeto do orçamento." }),
    ...(form.clientId ? {} : { clientId: "Selecione o cliente do orçamento." }),
    ...(isRequired(form.status)
      ? {}
      : { status: "Informe o status do orçamento." }),
  }),
  valores: (form) => ({
    ...(isNonNegativeNumber(form.total)
      ? {}
      : { total: "Informe valor total válido." }),
    ...(isNonNegativeNumber(form.deposit)
      ? {}
      : { deposit: "Informe valor de sinal válido." }),
    ...(isPositiveInteger(form.estimate)
      ? {}
      : { estimate: "Informe sessões estimadas válidas." }),
  }),
}

export default { campos, etapas, validacoes }
