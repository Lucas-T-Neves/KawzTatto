import assert from "node:assert/strict"
import test from "node:test"
import axios from "axios"
import { ApiImageRepository } from "./ImageRepository.js"

test("Axios uploads the multipart field with JWT and loads saved references by project", async (t) => {
  const path = "/api/v1/projetos/42/imagens"
  const token = "studio-token"
  const file = new File(["fake image content"], "referencia.png", { type: "image/png" })
  const image = { id: 7, projetoId: 42, nome: file.name, url: "https://example.test/referencia.png" }
  const savedImages = []
  const transport = { fetch: async (request) => {
    assert.equal(new URL(request.url).pathname, path)
    assert.equal(request.headers.get("Authorization"), `Bearer ${token}`)
    if (request.method === "POST") {
      assert.match(request.headers.get("Content-Type"), /^multipart\/form-data; boundary=/)
      const files = await request.formData()
      const uploaded = files.get("arquivo")
      assert.equal(uploaded.name, file.name)
      assert.equal(uploaded.type, file.type)
      assert.equal(await uploaded.text(), await file.text())
      savedImages.push(image)
      return Response.json(image, { status: 201 })
    }
    assert.equal(request.method, "GET")
    assert.equal(request.body, null)
    return Response.json(savedImages)
  } }
  const fetch = t.mock.method(transport, "fetch")
  const repository = new ApiImageRepository(axios.create({
    adapter: "fetch",
    baseURL: "https://example.test",
    env: { fetch: transport.fetch },
  }))

  assert.deepEqual(await repository.upload(42, file, token), image)
  assert.deepEqual(await repository.list(42, token), [image])
  assert.equal(fetch.mock.callCount(), 2)
})

test("Axios maps an image upload 502 to the shared user-facing error", async () => {
  const repository = new ApiImageRepository(axios.create({
    adapter: "fetch",
    baseURL: "https://example.test",
    env: { fetch: async () => new Response("<html>Bad Gateway</html>", { status: 502 }) },
  }))
  const file = new File(["image"], "referencia.png", { type: "image/png" })
  await assert.rejects(repository.upload(42, file, "token"), {
    status: 502,
    message: /temporariamente indisponível/,
  })
})

test("An image with mismatched content tells the user how to save a supported copy", async () => {
  const repository = new ApiImageRepository(axios.create({
    adapter: "fetch",
    baseURL: "https://example.test",
    env: { fetch: async () => Response.json({
      type: "https://kawz-tattoo-api.local/erros/regra-violada",
      detail: "O conteúdo do arquivo não corresponde ao formato informado",
    }, { status: 422 }) },
  }))
  const file = new File(["image"], "referencia.png", { type: "image/png" })

  await assert.rejects(repository.upload(42, file, "token"), {
    status: 422,
    message: /salve uma nova cópia em JPG, PNG, WebP ou GIF/,
  })
})
