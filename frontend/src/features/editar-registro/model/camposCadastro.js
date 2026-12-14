import cliente from "./formularios/clienteModel.js"
import projeto from "./formularios/projetoModel.js"
import agenda from "./formularios/agendaModel.js"
import financeiro from "./formularios/financeiroModel.js"
import orcamento from "./formularios/orcamentoModel.js"
import contrato from "./formularios/contratoModel.js"
import acompanhamento from "./formularios/acompanhamentoModel.js"

export { statusProjetos } from "./formularios/projetoModel.js"

export const formularios = {
  Clientes: cliente,
  Projetos: projeto,
  Agenda: agenda,
  Financeiro: financeiro,
  Orçamentos: orcamento,
  Contratos: contrato,
  Acompanhamentos: acompanhamento,
}

export const fields = Object.fromEntries(
  Object.entries(formularios).map(([tipo, formulario]) => [tipo, formulario.campos]),
)
