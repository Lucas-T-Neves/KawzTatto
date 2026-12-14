import { test } from "node:test"
import assert from "node:assert/strict"
import { validarAcesso } from "./acessoModel.js"

test("o acesso e o registro aplicam regras de senha diferentes", () => {
  const dados = {
    email: " cliente@example.org ",
    password: "curta",
    name: "Ana",
  }
  assert.equal(validarAcesso({ ...dados, mode: "login" }), "")
  assert.match(validarAcesso({ ...dados, mode: "register" }), /8 caracteres/)
  assert.match(validarAcesso({ ...dados, email: "" }), /e-mail/)
})
