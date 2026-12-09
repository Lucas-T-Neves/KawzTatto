import { strict as assert } from "node:assert"
import { test } from "node:test"
import axios from "axios"
import { createAxiosRequest } from "../../../shared/model/axiosRequest.js"
import { getConversationUrl } from "./conversationGateway.js"

test("loads the client's WhatsApp URL from the backend using Axios and JWT", async () => {
  const client = axios.create({
    baseURL: "https://example.test",
    adapter: "fetch",
    env: {
      fetch: async (request) => {
        assert.equal(new URL(request.url).pathname, "/api/v1/clientes/42/conversa")
        assert.equal(request.method, "GET")
        assert.equal(request.headers.get("Authorization"), "Bearer token")
        return Response.json({ clienteId: 42, url: "https://wa.me/5511900001000", status: "TELEFONE" })
      },
    },
  })
  const { signal } = new AbortController()
  assert.equal(await getConversationUrl(42, "token", signal, createAxiosRequest(client)), "https://wa.me/5511900001000")
})

test("respects a saved fallback and handles the absence of a configured conversation", async () => {
  const fallback = () => ({ status: "LINK_EXISTENTE", url: "wa.me/5511900001000" })
  const unavailable = () => ({ status: "NAO_CONFIGURADA", url: null })
  assert.equal(await getConversationUrl(42, "token", undefined, fallback), "https://wa.me/5511900001000")
  assert.equal(await getConversationUrl(42, "token", undefined, unavailable), "")
})

test("rejects conversation links that cannot be opened safely", async () => {
  const invalid = () => ({ status: "LINK_EXISTENTE", url: "javascript:alert(1)" })
  await assert.rejects(getConversationUrl(42, "token", undefined, invalid), /link da conversa é inválido/)
})
