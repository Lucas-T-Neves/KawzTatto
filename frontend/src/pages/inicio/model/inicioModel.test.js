import { test } from "node:test"
import { strict as assert } from "node:assert"
import { painelInicial } from "./inicioModel.js"

test("o painel mantém avisos pendentes e orçamentos sem duplicar lembretes da API", () => {
  const today = new Date().toLocaleDateString("en-CA")
  const { alerts } = painelInicial({
    Acompanhamentos: [
      { id: "1", status: "Pendente" },
      { id: "2", status: "Realizado" },
    ],
    Projetos: [
      { id: "3", name: "Lua", status: "Rascunho", expires: today },
      { id: "4", name: "Sol", status: "Cancelado", expires: today },
    ],
    Agenda: [
      {
        id: "5",
        kind: "Sessão",
        projectId: "3",
        date: today,
        status: "Confirmada",
      },
    ],
  })
  assert.deepEqual(
    alerts.map(({ collection, id }) => [collection, id]),
    [
      ["Acompanhamentos", "1"],
      ["Projetos", "3"],
    ],
  )
})
