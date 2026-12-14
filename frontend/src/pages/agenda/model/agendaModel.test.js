import { test } from "node:test"
import assert from "node:assert/strict"
import { addHour, prepararAgenda } from "./agendaModel.js"

test("a agenda combina os filtros de local, tipo e situação do projeto", () => {
  const atividade = { kind: "Sessão", projectId: "1", location: "Mauá" }
  const agenda = {
    activities: [
      atividade,
      { ...atividade, location: "Outro" },
      { ...atividade, projectId: "2" },
    ],
  }
  const { dates, entries } = prepararAgenda({
    agenda,
    focus: "2026-12-31",
    view: "Semana",
    location: "Mauá",
    activityType: "Sessão",
    projectStatus: "A iniciar",
    getProjectStatus: (id) => (id === "1" ? "A iniciar" : "Finalizado"),
  })
  assert.equal(dates.length, 7)
  assert.ok(dates.includes("2027-01-01"))
  assert.deepEqual(entries, [atividade])
  assert.equal(addHour("23:45"), "00:45")
})
