import assert from "node:assert/strict"
import test from "node:test"
import { ApiImageRepository } from "./ImageRepository.js"

test("uploads the multipart field with JWT and loads saved references by project", async (t) => {
  const path = "/api/v1/projetos/42/imagens"
  const token = "studio-token"
  const file = new File(["fake image content"], "referencia.png", { type: "image/png" })
  const image = { id: 7, projetoId: 42, nome: file.name, url: "https://example.test/referencia.png" }
  const savedImages = []
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, path)
    assert.equal(options.headers.Authorization, `Bearer ${token}`)
    if (options.method === "POST") {
      assert.equal(options.headers["Content-Type"], undefined)
      const request = new Request(`https://example.test${url}`, options)
      assert.match(request.headers.get("Content-Type"), /^multipart\/form-data; boundary=/)
      const files = await request.formData()
      const uploaded = files.get("arquivo")
      assert.equal(uploaded.name, file.name)
      assert.equal(uploaded.type, file.type)
      assert.equal(await uploaded.text(), await file.text())
      savedImages.push(image)
      return Response.json(image, { status: 201 })
    }
    assert.equal(options.method, "GET")
    assert.equal(options.body, undefined)
    return Response.json(savedImages)
  })

  assert.deepEqual(await new ApiImageRepository().upload(42, file, token), image)
  assert.deepEqual(await new ApiImageRepository().list(42, token), [image])
  assert.equal(fetch.mock.callCount(), 2)
})
