import { test } from "node:test"
import { strict as assert } from "node:assert"
import { simularAxios } from "@/shared/testing/simularAxios.js"
import { repositorioUsuario } from "./RepositorioUsuario.js"

const credentials = { email: "ana@example.invalid", password: "teste12345" }
const authenticated = { autenticado: true, nome: "Ana", tatuadorId: 7, token: "token-teste" }

test("o cadastro cria o perfil na API antes de autenticar", async (t) => {
  const requests = []
  simularAxios(t, (url, options) => {
    requests.push([options.method, url, JSON.parse(options.body)])
    return Response.json(requests.length === 1 ? { id: 7 } : authenticated)
  })
  const profile = await repositorioUsuario.enter({ ...credentials, mode: "register", name: " Ana " })
  const login = { email: credentials.email, senha: credentials.password }
  assert.deepEqual(requests, [
    ["POST", "/api/v1/tatuadores", { nome: "Ana", ...login }],
    ["POST", "/api/v1/tatuadores/autenticacao", login],
  ])
  assert.deepEqual(profile, { name: "Ana", email: credentials.email, token: authenticated.token, id: 7 })
})

test("uma resposta sem token ou sem autenticação não abre uma sessão", async (t) => {
  const mock = simularAxios(t)
  for (const reply of [{ ...authenticated, token: "" }, { ...authenticated, autenticado: false }]) {
    mock.respond = () => Response.json(reply)
    await assert.rejects(repositorioUsuario.enter({ ...credentials, mode: "login" }), /senha incorretos/)
  }
})

test("se a API recusar o cadastro, o frontend não tenta fazer login", async (t) => {
  const mock = simularAxios(t, () => Response.json({}, { status: 409 }))
  await assert.rejects(
    repositorioUsuario.enter({ ...credentials, mode: "register", name: "Ana" }),
    { status: 409 },
  )
  assert.equal(mock.respond.mock.callCount(), 1)
})
