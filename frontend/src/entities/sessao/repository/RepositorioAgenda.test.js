import { simularAxios } from "@/shared/testing/simularAxios.js"
import { test } from "node:test"
import { strict as assert } from "node:assert"
import RepositorioAgenda from "./RepositorioAgenda.js"
import {
  fromApiActivity,
  fromApiSession,
  toApiActivity,
  toApiSession,
} from "../model/mapeadorAgenda.js"

test("agenda combina atividades e sessões em uma única coleção", async (t) => {
  const api = simularAxios(t)
  const calls = []
  api.respond = async (url, options) => {
    calls.push({ url, options })
    if (String(url).includes("/atividades")) {
      return new Response(JSON.stringify([
        {
          id: 1,
          projetoId: 10,
          clienteId: 20,
          titulo: "Planejamento",
          descricao: "Planejar arte",
          tipo: "TAREFA",
          data: "2026-10-26",
          inicio: "09:00:00",
          termino: "10:00:00",
        },
      ]), { status: 200 })
    }
    return new Response(JSON.stringify({
      content: [
        {
          id: 2,
          projetoId: 10,
          dataHorario: "2026-10-27T14:30:00",
          localAtendimento: "Mauá",
          statusSessao: "A confirmar",
          observacoesSessao: "Levar referência",
        },
      ],
      totalPages: 1,
    }), { status: 200 })
  }
  const repo = new RepositorioAgenda("token", "7")
  const list = await repo.list()
  assert.equal(calls.length, 2)
  assert.ok(list.some((item) => item.entryType === "atividade"))
  assert.ok(list.some((item) => item.entryType === "sessao"))
  const activity = list.find((item) => item.entryType === "atividade")
  const session = list.find((item) => item.entryType === "sessao")
  assert.equal(activity.projectId, "10")
  assert.equal(activity.clientId, "20")
  assert.equal(session.kind, "Sessão")
  assert.equal(session.projectId, "10")
  assert.equal(session.start, "14:30")
})

test("save de sessão usa endpoint de sessões e payload correto", async (t) => {
  const api = simularAxios(t)
  const calls = []
  api.respond = async (url, options) => {
    calls.push({ url, options })
    return new Response(JSON.stringify({
      id: 99,
      projetoId: 321,
      dataHorario: "2026-10-28T15:00:00",
      localAtendimento: "Vila Mariana",
      statusSessao: "Confirmada",
      observacoesSessao: "Sessão teste",
    }), { status: 200 })
  }
  const repo = new RepositorioAgenda("token", "7")
  const saved = await repo.save({
    kind: "Sessão",
    projectId: "321",
    date: "2026-10-28",
    start: "15:00",
    location: "Vila Mariana",
    status: "Confirmada",
    notes: "Sessão teste",
  })
  assert.equal(calls[0].url, "/api/v1/sessoes")
  assert.equal(calls[0].options.method, "POST")
  assert.deepEqual(JSON.parse(calls[0].options.body), {
    projetoId: 321,
    dataHorario: "2026-10-28T15:00:00",
    localAtendimento: "Vila Mariana",
    statusSessao: "Confirmada",
    observacoesSessao: "Sessão teste",
  })
  assert.equal(saved.entryType, "sessao")
  assert.equal(saved.kind, "Sessão")
})

test("save de atividade mantém endpoint de atividades", async (t) => {
  const api = simularAxios(t)
  const calls = []
  api.respond = async (url, options) => {
    calls.push({ url, options })
    return new Response(JSON.stringify({ id: 7, tipo: "TAREFA", titulo: "Contato" }), { status: 200 })
  }
  const repo = new RepositorioAgenda("token", "8")
  await repo.save({
    kind: "Tarefa",
    name: "Contato",
    notes: "Ligar",
    date: "2026-10-30",
    start: "10:00",
    end: "10:30",
    projectId: "44",
    clientId: "55",
  })
  assert.equal(calls[0].url, "/api/v1/atividades")
  assert.deepEqual(JSON.parse(calls[0].options.body), {
    tatuadorId: 8,
    projetoId: 44,
    clienteId: 55,
    descricao: "Contato",
    tipo: "TAREFA",
    titulo: "Contato",
    data: "2026-10-30",
    inicio: "10:00",
    termino: "10:30",
    local: null,
    observacoes: "Ligar",
  })
})

for (const kind of ["Tarefa", "Evento"]) {
  test(`${kind} preserva o título e as observações de até 2000 caracteres`, () => {
    const name = "A".repeat(120)
    for (const size of [0, 45, 46, 2000]) {
      const notes = "x".repeat(size)
      const activity = toApiActivity({ kind, name, notes }, 1)
      assert.equal(activity.titulo, name)
      assert.equal(activity.descricao, name.slice(0, 45))
      assert.equal(activity.observacoes, notes || null)
    }
  })
}

test("a descrição curta não divide um emoji no limite da API", () => {
  const prefix = "A".repeat(44)
  const activity = toApiActivity({ kind: "Evento", name: prefix + "📅" }, 1)
  assert.equal(activity.descricao, prefix)
})

test("ao confirmar uma sessão, o repositório repassa a recusa da API", async (t) => {
  const detail = "Registre o pagamento do sinal antes de confirmar a sessão."
  simularAxios(t, (url, options) => {
    assert.equal(url, "/api/v1/sessoes")
    assert.equal(options.method, "POST")
    assert.equal(JSON.parse(options.body).statusSessao, "Confirmada")
    return Response.json({
      type: "https://kawz-tattoo-api.local/erros/regra-violada", detail,
    }, { status: 422 })
  })
  const repository = new RepositorioAgenda("token", 1)
  await assert.rejects(repository.save({
    kind: "Sessão", projectId: "3", status: "Confirmada", date: "2026-10-25", start: "10:00",
  }), { status: 422, message: detail })
})

test("helpers de agenda mapeiam sessão e atividade corretamente", () => {
  assert.equal(toApiSession({ projectId: "1", date: "2026-10-26", start: "09:00" }).projetoId, 1)
  assert.equal(fromApiSession({ id: 2, projetoId: 3, dataHorario: "2026-10-26T09:00:00" }).kind, "Sessão")
  assert.equal(fromApiActivity({ id: 3, tipo: "SESSÃO" }).kind, "Sessão")
})
