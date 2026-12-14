import { test } from "node:test"
import assert from "node:assert/strict"
import { filtrarClientes } from "./clientesModel.js"

test("a pesquisa de clientes combina contato e situação sem alterar a lista", () => {
  const registros = [
    { name: "Ana", phone: "11999", status: "Cliente" },
    { name: "Dani", instagram: "@AnaArte", status: "Interessado" },
  ]
  const status = (cliente) => cliente.status
  assert.deepEqual(filtrarClientes(registros, "ANA", "Interessado", status), [
    registros[1],
  ])
  assert.deepEqual(filtrarClientes(registros, "999", "Todos", status), [
    registros[0],
  ])
  assert.deepEqual(filtrarClientes(registros, "cliente", "Todos", status), [
    registros[0],
  ])
  assert.equal(registros.length, 2)
})
