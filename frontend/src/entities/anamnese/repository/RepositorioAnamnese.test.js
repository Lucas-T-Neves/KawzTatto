import assert from "node:assert/strict"
import test from "node:test"
import axios, { AxiosError } from "axios"
import RepositorioAnamnese from "./RepositorioAnamnese.js"
import { preencherDadosIniciais } from "@/features/preencher-anamnese/model/preencherDadosIniciais.js"

test("loads paginated sessions and uses JWT on JSON, multipart and PDF requests", async () => {
  const calls = []
  const pdf = new Blob(["%PDF-"], { type: "application/pdf" })
  const file = new File([pdf], "assinado.pdf", { type: pdf.type })
  const client = axios.create({ adapter: async (config) => {
    calls.push(config)
    assert.equal(config.headers.get("Authorization"), "Bearer token")
    const data = config.url === "/api/v1/sessoes"
      ? { content: [{ id: config.params.pagina + 1, dataHorario: `2026-12-1${config.params.pagina}T10:00:00` }], totalPages: 2 }
      : config.url.endsWith("/download") ? pdf : { id: 31 }
    return { data, status: 200, headers: {}, config }
  } })
  const repository = new RepositorioAnamnese("token", client)

  assert.deepEqual((await repository.listSessions(52)).map(({ id }) => id), [1, 2])
  const saved = await repository.create(2, { nome: "Cliente" })
  await repository.generate(saved.id)
  await repository.uploadSigned(saved.id, file)
  assert.equal(await repository.download(saved.id, true), pdf)
  assert.deepEqual(calls.map(({ url }) => url), [
    "/api/v1/sessoes", "/api/v1/sessoes", "/api/v1/sessoes/2/anamnese",
    "/api/v1/anamneses/31/pdf", "/api/v1/anamneses/31/documento-assinado",
    "/api/v1/anamneses/31/documento-assinado/download",
  ])
  assert.equal(calls[0].params.projetoId, 52)
  assert.equal(JSON.parse(calls[2].data).nome, "Cliente")
  assert.equal(calls[4].data.get("arquivo").name, "assinado.pdf")
  assert.equal(calls[5].responseType, "blob")
})

test("handles Problem Details returned as a blob for a failed download", async () => {
  const client = axios.create({ adapter: async (config) => {
    const data = new Blob([JSON.stringify({
      type: "https://kawz-tattoo-api.local/erros/regra-violada",
      detail: "O PDF desta anamnese ainda não foi gerado.",
    })], { type: "application/problem+json" })
    throw new AxiosError("Unprocessable Entity", "ERR_BAD_REQUEST", config, null, { status: 422, data, config })
  } })
  const repository = new RepositorioAnamnese("token", client)
  await assert.rejects(repository.download(31), {
    status: 422,
    message: "O PDF desta anamnese ainda não foi gerado.",
  })
})

test("anamnese envia as observações sem confundir o endereço de atendimento com o local da tatuagem", () => {
  const client = { nome: "Cliente", telefone: "(11) 90000-0000", cpf: "000.000.000-00" }
  const session = {
    localAtendimento: "Estúdio",
    observacoesSessao: "Conferir o desenho",
    dataHorario: "2026-12-10T10:00:00",
  }
  assert.deepEqual(preencherDadosIniciais(client, session, "Tatuadora"), {
    ...client,
    procedimento: {
      observacoes: "Conferir o desenho",
      data: "2026-12-10",
      profissional: "Tatuadora",
    },
  })
})

test("anamnese deixa em branco observações ausentes e nome de exemplo do profissional", () => {
  const data = preencherDadosIniciais({}, { dataHorario: "2026-12-10T10:00:00" }, " String ")
  assert.deepEqual(JSON.parse(JSON.stringify(data)).procedimento, {
    data: "2026-12-10", profissional: "", observacoes: "",
  })
})
