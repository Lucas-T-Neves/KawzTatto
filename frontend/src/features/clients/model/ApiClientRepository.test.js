import { test } from "node:test"
import { strict as assert } from "node:assert"
import ApiClientRepository, { fromApiClient, toApiClient } from "./ApiClientRepository.js"
import { apiAuthRepository } from "../../auth/model/ApiAuthRepository.js"

test("clients use the exact paginated API contract and JWT header", async () => {
  const original = globalThis.fetch
  const calls = []
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options })
    return new Response(JSON.stringify({ content: [{ id: 42, nome: "Ana", status: "CLIENTE", telefone: null }], totalPages: 3 }), { status: 200 })
  }
  try {
    const repo = new ApiClientRepository("token-test")
    const page = await repo.list(1)
    assert.equal(calls[0].url, "/api/v1/clientes?pagina=1&tamanho=20")
    assert.equal(calls[0].options.headers.Authorization, "Bearer token-test")
    assert.equal(page.totalPages, 3)
    assert.deepEqual(fromApiClient(page.content[0]), {
      id: "42", name: "Ana", phone: "", instagram: "", channel: "", folder: "",
      music: "", food: "", style: "", habits: "", notes: "",
      status: "CLIENTE", created: undefined, source: "api",
    })
  } finally { globalThis.fetch = original }
})

test("client writes send only ClienteInput fields and accept empty DELETE response", async () => {
  const original = globalThis.fetch
  const calls = []
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options })
    return options.method === "DELETE" ? new Response(null, { status: 204 }) : new Response(JSON.stringify({ id: 42, nome: "Ana", status: "CLIENTE" }), { status: 200 })
  }
  try {
    const repo = new ApiClientRepository("token-test")
    await repo.save({ id: "42", name: " Ana ", phone: "", status: "CLIENTE", notes: "local", music: "local" })
    assert.equal(calls[0].url, "/api/v1/clientes/42")
    assert.equal(calls[0].options.method, "PUT")
    assert.deepEqual(JSON.parse(calls[0].options.body), {
      nome: "Ana", telefone: null, instagram: null, canalAquisicao: null, linkPasta: null,
      musicaFavorita: "local", comidaFavorita: null, estiloTatuagemFavorita: null,
      habitos: null, observacoesGerais: "local", status: "CLIENTE",
    })
    assert.equal(await repo.remove("42"), null)
    assert.equal(calls[1].options.method, "DELETE")
    assert.equal(toApiClient({ name: "Ana" }).status, "Interessado")
  } finally { globalThis.fetch = original }
})

test("editing a client preserves a WhatsApp fallback stored by the backend", () => {
  const linkConversa = "https://wa.me/5511900001000"
  const client = fromApiClient({ id: 42, nome: "Ana", linkConversa })
  const payload = toApiClient({ ...client, phone: "" })
  assert.equal(payload.linkConversa, linkConversa)
})

test("API failures give friendly feedback and preserve the status for callers", async () => {
  const original = globalThis.fetch
  const repository = new ApiClientRepository("token")
  try {
    globalThis.fetch = async () => new Response(JSON.stringify({ detail: "JSON inválido" }), { status: 400 })
    await assert.rejects(repository.get(3), { status: 400, message: /Confira os dados/ })
    globalThis.fetch = async () => new Response("<html>Bad Gateway</html>", { status: 502 })
    await assert.rejects(repository.list(), { status: 502, message: /O sistema está temporariamente indisponível/ })
    globalThis.fetch = async () => new Response(JSON.stringify({
      type: "https://kawz-tattoo-api.local/erros/servico-externo",
      detail: "Cloudinary não configurado (defina CLOUDINARY_*)",
    }), { status: 502 })
    await assert.rejects(repository.list(), { status: 502, message: /^Um serviço necessário para esta ação está indisponível\. Tente novamente em instantes\.$/ })
    globalThis.fetch = async () => new Response(JSON.stringify({
      type: "https://kawz-tattoo-api.local/erros/regra-violada",
      detail: "O sinal não pode ser maior que o valor total",
    }), { status: 422 })
    await assert.rejects(repository.list(), { status: 422, message: /O sinal não pode ser maior que o valor total/ })
    globalThis.fetch = async () => { throw new TypeError("offline") }
    await assert.rejects(repository.list(), /Não foi possível conectar/)
  } finally { globalThis.fetch = original }
})

test("an HTML fallback is reported as an invalid API response", async () => {
  const original = globalThis.fetch
  globalThis.fetch = async () => new Response("<html>Vite fallback</html>", {
    status: 200, headers: { "Content-Type": "text/html" },
  })
  try {
    await assert.rejects(new ApiClientRepository("token").list(), /resposta inesperada/)
  } finally { globalThis.fetch = original }
})

test("authentication uses the backend login DTO and rejects unauthenticated response", async () => {
  const original = globalThis.fetch
  const calls = []
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options })
    return new Response(JSON.stringify({ autenticado: false, token: null }), { status: 200 })
  }
  try {
    await assert.rejects(apiAuthRepository.enter({ mode: "login", email: "a@b.com", password: "wrong" }), /incorretos/)
    assert.equal(calls[0].url, "/api/v1/tatuadores/autenticacao")
    assert.deepEqual(JSON.parse(calls[0].options.body), { email: "a@b.com", senha: "wrong" })
  } finally { globalThis.fetch = original }
})
