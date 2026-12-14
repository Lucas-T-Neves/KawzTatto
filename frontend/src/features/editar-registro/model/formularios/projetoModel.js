import {
  isRequired,
  isPositiveInteger,
  isNonNegativeNumber,
} from "../validadores.js"

export const statusProjetos = [
  "A iniciar",
  "Em andamento",
  "Finalizado",
  "Cancelado",
]
export const secoesProjeto = {
  "Dados gerais": ["name", "clientId", "status", "folder", "reference"],
  Características: [
    "description",
    "style",
    "size",
    "body",
    "complexity",
    "colors",
  ],
  Orçamento: ["total", "deposit", "estimate"],
  Acompanhamento: ["pre", "post"],
}

const campos = [
  ["name", "Nome"],
  ["clientId", "Cliente", "Clientes"],
  ["status", "Status", statusProjetos],
  ["folder", "Link da pasta do projeto", "url"],
  ["reference", "Imagem de referência", "image"],
  ["description", "Descrição da arte", "textarea"],
  ["style", "Estilo"],
  ["size", "Tamanho"],
  ["body", "Localização no corpo"],
  ["complexity", "Complexidade"],
  ["colors", "Cores"],
  ["total", "Valor total", "number"],
  ["deposit", "Sinal obrigatório", "number"],
  ["estimate", "Sessões estimadas", "number"],
  ["pre", "Lembrete pré-tatuagem", ["Sim", "Não"]],
  ["post", "Lembrete pós-tatuagem", ["Sim", "Não"]],
]

const etapas = [
  {
    id: "identificacao",
    title: "Identificação",
    fields: ["name", "clientId", "status"],
  },
  {
    id: "caracteristicas",
    title: "Características",
    fields: [
      "description",
      "style",
      "size",
      "body",
      "complexity",
      "colors",
      "reference",
      "folder",
    ],
  },
  {
    id: "orcamento",
    title: "Orçamento",
    fields: ["total", "deposit", "estimate"],
  },
  { id: "acompanhamento", title: "Acompanhamento", fields: ["pre", "post"] },
]

const validacoes = {
  identificacao: (form) => ({
    ...(form.clientId ? {} : { clientId: "Selecione o cliente do projeto." }),
    ...(isRequired(form.status)
      ? {}
      : { status: "Informe o status do projeto." }),
  }),
  caracteristicas: (form) => ({
    ...(isRequired(form.name) || isRequired(form.description)
      ? {}
      : { description: "Informe a descrição do projeto." }),
  }),
  orcamento: (form) => ({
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

export default {
  campos,
  etapas,
  validacoes,
  secoes: {
    "Dados gerais": "identificacao",
    Características: "caracteristicas",
    Orçamento: "orcamento",
    Acompanhamento: "acompanhamento",
  },
}
