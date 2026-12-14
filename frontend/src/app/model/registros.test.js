import { test } from "node:test"
import assert from "node:assert/strict"
import { registrosRelacionados } from "./registrosRelacionados.js"
import { camposDetalhe } from "./apresentacaoRegistros.js"
import { operacoesCadastro } from "./operacoesCadastro.js"

const agenda = [
  { projectId: "p", kind: "Sessão", date: "2026-06-06" },
  { projectId: "p", kind: "Sessão", date: "2026-06-04", status: "Cancelada" },
  { projectId: "p", kind: "Sessão", date: "2026-06-01" },
  { projectId: "p", kind: "Sessão", date: "2026-06-03" },
  { projectId: "p", kind: "Evento", date: "2026-06-05" },
]
const buscar = (_, id) => id === "p" ? { clientId: "c" } : null

test("cliente vê sessões futuras e de hoje, projeto mantém o histórico ordenado", () => {
  const ficha = (pagina) => registrosRelacionados(pagina, () => agenda, buscar, "2026-06-03")
  assert.deepEqual(ficha("Clientes")("Agenda", { id: "c" }), [agenda[3], agenda[0]])
  assert.deepEqual(ficha("Projetos")("Agenda", { id: "p" }), [agenda[2], agenda[3], agenda[1], agenda[0]])
})

test("pagamentos do cliente incluem vínculos pelo projeto e excluem despesas", () => {
  const entradas = [{ clientId: "c" }, { projectId: "p" }, { clientId: "c", kind: "Despesa" }, { clientId: "outro" }]
  const relacionados = registrosRelacionados("Clientes", () => entradas, buscar)
  assert.deepEqual(relacionados("Financeiro", { id: "c" }), entradas.slice(0, 2))
})

test("detalhe de atividade oculta local e preserva valores iguais a zero", () => {
  const registro = { collection: "Agenda", location: "Estúdio", quantidade: 0 }
  assert.deepEqual(camposDetalhe(registro, [["location", "Local"], ["quantidade", "Quantidade"]], buscar),
    [{ chave: "quantidade", rotulo: "Quantidade", valor: 0 }])
})

test("falha na gravação não gera aviso de sucesso nem navegação", async () => {
  const dados = { save: async () => { throw new Error("Falha ao salvar") } }
  const operacoes = operacoesCadastro({
    dadosClientes: dados, dadosProjetos: dados, dadosAgenda: dados, dadosOrcamentos: dados,
    dadosFinanceiros: dados, dadosAcompanhamentos: dados, dadosContratos: dados,
    setNotice: assert.fail, routerNavigate: assert.fail,
  })
  await assert.rejects(operacoes.Clientes.salvar({}), /Falha ao salvar/)
})
