import { test } from "node:test"
import assert from "node:assert/strict"
import { valoresVinculados } from "./detalhesProjetoModel.js"

test("o orçamento mantém os vínculos e a estimativa do projeto de origem", () => {
  const projeto = { id: "3", clientId: "9", name: "Lua", estimate: "2" }
  assert.deepEqual(valoresVinculados(projeto, "Orçamentos"), {
    projectId: "3", clientId: "9", name: "Orçamento Lua", estimate: "2", deposit: "0", expires: "",
  })
})
