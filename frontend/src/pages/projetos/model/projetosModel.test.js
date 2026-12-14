import { test } from "node:test"
import assert from "node:assert/strict"
import { filtrarProjetos } from "./projetosModel.js"

test("a pesquisa de projetos combina nome e status", () => {
  const projetos = [
    { name: "Flor azul", status: "Finalizado" },
    { name: "Flor vermelha", status: "Em andamento" },
  ]
  assert.deepEqual(filtrarProjetos(projetos, "FLOR", "Finalizado"), [
    projetos[0],
  ])
  assert.deepEqual(filtrarProjetos(projetos, "", "Todos"), projetos)
  assert.deepEqual(filtrarProjetos(projetos, "azul", "Em andamento"), [])
})
