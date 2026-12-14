import { strict as assert } from "node:assert"
import { test } from "node:test"
import {
  clientPersonalFields,
  clientPreferenceFields,
  obterEtapas,
  secoesProjeto,
  etapaDaSecao,
  validarFormulario,
  validarEtapa,
  camposVisiveis,
} from "./configuracaoFormulario.js"

test("client data keeps personal/contact fields and preference notes", () => {
  for (const key of ["name", "phone", "instagram", "channel", "folder"])
    assert.ok(clientPersonalFields.includes(key), key)
  for (const key of ["location", "body", "size", "chat", "idea", "budget", "availability", "status"])
    assert.ok(!clientPersonalFields.includes(key), key)
  assert.ok(!clientPersonalFields.includes("notes"))
  assert.ok(clientPreferenceFields.includes("notes"))
  assert.deepEqual(
    camposVisiveis("Clientes", {}, "Dados pessoais"),
    clientPersonalFields,
  )
  assert.deepEqual(
    camposVisiveis("Clientes", {}, "Preferências"),
    clientPreferenceFields,
  )
})

test("follow-ups have a date without a description input", () => {
  const keys = camposVisiveis("Acompanhamentos", {}, "")
  assert.ok(keys.includes("date"))
  assert.ok(!keys.includes("name"))
})

test("session forms omit activity choice and charged amount but keep scheduling and project", () => {
  const keys = camposVisiveis("Agenda", { kind: "Sessão" }, "")
  for (const key of ["projectId", "date", "start", "end"])
    assert.ok(keys.includes(key), key)
  assert.ok(!keys.includes("kind"))
  assert.ok(!keys.includes("value"))
  assert.ok(
    !camposVisiveis("Agenda", { kind: "Tarefa" }, "").includes("projectId"),
  )
})

test("project forms omit accepted proposal, difficulty, notes and payment method", () => {
  const all = Object.values(secoesProjeto).flat()
  for (const key of ["accepted", "difficulty", "notes", "method"])
    assert.ok(!all.includes(key), key)
  for (const key of ["name", "clientId", "reference", "description", "total"])
    assert.ok(all.includes(key), key)
})

test("payment forms omit session selection", () => {
  const keys = camposVisiveis("Financeiro", { kind: "Receita" }, "")
  assert.ok(!keys.includes("sessionId"))
  assert.ok(keys.includes("projectId"))
})

test("stepper configuration maps sections and keeps final action in last step", () => {
  const projectSteps = obterEtapas("Projetos", {})
  assert.equal(projectSteps.length, 4)
  assert.equal(projectSteps[0].id, "identificacao")
  assert.equal(etapaDaSecao("Projetos", "Orçamento", {}), "orcamento")
  const expenseSteps = obterEtapas("Financeiro", { kind: "Despesa" })
  assert.deepEqual(expenseSteps.map((step) => step.id), [
    "contextoDespesa",
    "valorData",
    "observacoes",
  ])
})

test("step validation blocks required fields by current step and before finish", () => {
  const firstStepErrors = validarEtapa("Orçamentos", { status: "Rascunho" }, "vinculos")
  assert.equal(firstStepErrors.projectId, "Selecione o projeto do orçamento.")
  assert.equal(firstStepErrors.clientId, "Selecione o cliente do orçamento.")
  const finishErrors = validarFormulario("Financeiro", {
    kind: "Receita",
    projectId: "",
    value: "",
    date: "",
    status: "",
  })
  assert.equal(finishErrors.projectId, "Selecione o projeto da movimentação.")
  assert.equal(finishErrors.value, "Informe um valor válido.")
  assert.equal(finishErrors.date, "Informe a data da movimentação.")
  assert.equal(finishErrors.status, "Informe o status da movimentação.")
})
