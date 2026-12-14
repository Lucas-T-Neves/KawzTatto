import { simularAxios } from "@/shared/testing/simularAxios.js"
import { test } from "node:test"
import { strict as assert } from "node:assert"
import RepositorioCliente from "./RepositorioCliente.js"
import { converterClienteDaApi, converterClienteParaApi } from "../model/mapeadorCliente.js"
import { repositorioUsuario } from "@/entities/usuario/repository/RepositorioUsuario.js"

test("clients use the exact paginated API contract and JWT header", async (t) => {
  const api = simularAxios(t)
  const calls = []
  api.respond = async (url, options) => {
    calls.push({ url, options })
    return new Response(JSON.stringify({ content: [{ id: 42, nome: "Ana", status: "CLIENTE", telefone: null }], totalPages: 3 }), { status: 200 })
  }
  const repo = new RepositorioCliente("token-test")
  const page = await repo.list(1)
  assert.equal(calls[0].url, "/api/v1/clientes?pagina=1&tamanho=20")
  assert.equal(calls[0].options.headers.Authorization, "Bearer token-test")
  assert.equal(page.totalPages, 3)
  assert.deepEqual(converterClienteDaApi(page.content[0]), {
    id: "42", name: "Ana", phone: "", instagram: "", channel: "", folder: "",
    music: "", food: "", style: "", habits: "", notes: "",
    status: "CLIENTE", created: undefined, source: "api",
  })
})

test("client writes send only ClienteInput fields and accept empty DELETE response", async (t) => {
  const api = simularAxios(t)
  const calls = []
  api.respond = async (url, options) => {
    calls.push({ url, options })
    return options.method === "DELETE" ? new Response(null, { status: 204 }) : new Response(JSON.stringify({ id: 42, nome: "Ana", status: "CLIENTE" }), { status: 200 })
  }
  const repo = new RepositorioCliente("token-test")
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
  assert.equal(converterClienteParaApi({ name: "Ana" }).status, "Interessado")
})

test("editing a client preserves a WhatsApp fallback stored by the backend", () => {
  const linkConversa = "https://wa.me/5511900001000"
  const client = converterClienteDaApi({ id: 42, nome: "Ana", linkConversa })
  const payload = converterClienteParaApi({ ...client, phone: "" })
  assert.equal(payload.linkConversa, linkConversa)
})

test("an outdated client request is cancelled with the AbortError expected by the ViewModels", async (t) => {
  const controller = new AbortController()
  const api = simularAxios(t, async (_url, { signal }) => {
    assert.equal(signal, controller.signal)
    controller.abort()
    return Response.json({ id: 42, nome: "Ana" })
  })
  await assert.rejects(new RepositorioCliente("token").get(42, controller.signal), { name: "AbortError" })
  assert.equal(api.respond.mock.callCount(), 1)
})

test("an empty DELETE succeeds while an empty client list response is reported as a failure", async (t) => {
  simularAxios(t, () => new Response(null, { status: 200 }))
  const repository = new RepositorioCliente("token")
  assert.equal(await repository.remove(42), null)
  await assert.rejects(repository.list(), /Não foi possível concluir esta ação/)
})

test("an expired authenticated session gets a login instruction", async (t) => {
  simularAxios(t, () => new Response(null, { status: 401 }))
  await assert.rejects(new RepositorioCliente("token").list(), {
    status: 401,
    message: "Sua sessão expirou. Entre novamente para continuar.",
  })
})

test("API failures give friendly feedback and preserve the status for callers", async (t) => {
  const api = simularAxios(t)
  const repository = new RepositorioCliente("token")
  api.respond = async () => new Response(JSON.stringify({ detail: "JSON inválido" }), { status: 400 })
  await assert.rejects(repository.get(3), { status: 400, message: /Confira os dados/ })
  api.respond = async () => new Response("<html>Bad Gateway</html>", { status: 502 })
  await assert.rejects(repository.list(), { status: 502, message: /O sistema está temporariamente indisponível/ })
  api.respond = async () => new Response(JSON.stringify({
    type: "https://kawz-tattoo-api.local/erros/servico-externo",
    detail: "Cloudinary não configurado (defina CLOUDINARY_*)",
  }), { status: 502 })
  await assert.rejects(repository.list(), { status: 502, message: /^Um serviço necessário para esta ação está indisponível\. Tente novamente em instantes\.$/ })
  api.respond = async () => new Response(JSON.stringify({
    type: "https://kawz-tattoo-api.local/erros/regra-violada",
    detail: "O sinal não pode ser maior que o valor total",
  }), { status: 422 })
  await assert.rejects(repository.list(), { status: 422, message: /O sinal não pode ser maior que o valor total/ })
  api.respond = async () => { throw new TypeError("offline") }
  await assert.rejects(repository.list(), /Não foi possível conectar/)
})

test("an HTML fallback is reported as an invalid API response", async (t) => {
  const api = simularAxios(t)
  api.respond = async () => new Response("<html>Vite fallback</html>", {
    status: 200, headers: { "Content-Type": "text/html" },
  })
  await assert.rejects(new RepositorioCliente("token").list(), /resposta inesperada/)
})

test("authentication uses the backend login DTO and rejects unauthenticated response", async (t) => {
  const api = simularAxios(t)
  const calls = []
  api.respond = async (url, options) => {
    calls.push({ url, options })
    return new Response(JSON.stringify({ autenticado: false, token: null }), { status: 200 })
  }
  await assert.rejects(repositorioUsuario.enter({ mode: "login", email: "a@b.com", password: "wrong" }), /incorretos/)
  assert.equal(calls[0].url, "/api/v1/tatuadores/autenticacao")
  assert.deepEqual(JSON.parse(calls[0].options.body), { email: "a@b.com", senha: "wrong" })
})
