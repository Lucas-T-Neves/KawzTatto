import { test as base, expect } from "@playwright/test"

export { expect }
export const button = (page, name) => page.getByRole("button", { name })
export const nav = (page, name) =>
  page.getByRole("link", { name, exact: true }).click()
export async function login(page, senha = "teste12345") {
  await page.getByPlaceholder("seu@email.com").fill("teste@example.com")
  await page.getByPlaceholder("Sua senha").fill(senha)
  await button(page, "Entrar").click()
}

export const test = base.extend({
  fixedTime: [null, { option: true }],
  page: async ({ page, context, baseURL, fixedTime }, use) => {
    const errors = []
    if (fixedTime) await page.clock.setFixedTime(new Date(fixedTime))
    const date = new Date(fixedTime ?? Date.now()).toLocaleDateString("sv-SE", {
      timeZone: "America/Sao_Paulo",
    })
    const deleted = new Set()
    const db = {
      atividades: [],
      clientes: [{ id: 2, nome: "Ana Teste", status: "Interessado" }],
      projetos: [
        {
          id: 3,
          nome: "Lua Azul",
          clienteId: 2,
          statusProjeto: "Em andamento",
          quantidadeSessoes: 2,
          valorTotal: 500,
          valorSinal: 100,
        },
      ],
      sessoes: [
        {
          id: 4,
          projetoId: 3,
          clienteId: 2,
          dataHorario: date + "T14:00:00",
          statusSessao: "A confirmar",
          nome: "Sessão Lua",
        },
      ],
      orcamentos: [],
      movimentacoes: ["ENTRADA", "SAIDA"].map((naturezaTransacao, i) => ({
        id: 10 + i,
        naturezaTransacao,
        categoria: i ? "Tinta" : "Arte",
        valorMonetario: i ? 120 : 450,
        statusPagamento: "PAGO",
        dataOcorrencia: date,
      })),
    }
    let nextId = 20
    page.on("pageerror", (error) => errors.push(error.message))
    // Só tolera respostas de erro produzidas explicitamente pelo cenário.
    const expectedErrors = new Set()
    page.on("console", (message) => {
      if (message.type() !== "error") return
      const status = message
        .text()
        .match(/server responded with a status of (\d+)/)?.[1]
      if (
        status &&
        expectedErrors.delete(status + " " + message.location().url)
      )
        return
      errors.push(message.text())
    })
    await context.route("**/*", async (route) => {
      const req = route.request()
      const { origin, pathname } = new URL(req.url())
      if (origin !== baseURL) return route.abort()
      if (!pathname.startsWith("/api/")) return route.continue()
      const path = pathname.slice("/api/v1/".length)
      const method = req.method()
      const problem = (status, json = {}) => {
        expectedErrors.add(status + " " + req.url())
        return route.fulfill({ status, json })
      }
      const json = (value) => route.fulfill({ json: value })
      if (path === "tatuadores/autenticacao" && method === "POST") {
        const { email, senha } = req.postDataJSON()
        return json(
          email === "teste@example.com" && senha === "teste12345"
            ? { autenticado: true, nome: "Teste", token: "fake", tatuadorId: 1 }
            : { autenticado: false },
        )
      }
      if (req.headers().authorization !== "Bearer fake")
        errors.push("Token ausente: " + path)
      const [resource, id, child] = path.split("/")
      const rows = db[resource]
      if (method === "POST" && path === "projetos/3/imagens") {
        if (!req.postDataBuffer().includes('filename="lua.png"'))
          errors.push("Imagem ausente")
        return json({ id: 5, url: "/logo.png" })
      }
      if (method === "POST" && path === "sessoes/4/anamnese") {
        db.anamneses = [{ id: 6, sessaoId: 4, ...req.postDataJSON() }]
        return json(db.anamneses[0])
      }
      if (method === "POST" && path === "anamneses/6/pdf") {
        db.anamneses[0].pdfUrl = "https://example.test/ficha.pdf"
        return json(db.anamneses[0])
      }
      if (method === "POST" && path === "anamneses/6/documento-assinado") {
        if (!req.postDataBuffer().includes('filename="assinada.pdf"')) errors.push("PDF assinado ausente")
        db.anamneses[0].documentoAssinadoUrl = "https://example.test/assinada.pdf"
        return json(db.anamneses[0])
      }
      if (method === "POST" && path === "atividades") {
        const data = req.postDataJSON()
        if (
          db.atividades.some(
            (item) => item.data === data.data && item.inicio === data.inicio,
          )
        )
          return problem(409)
      }
      if (method === "GET") {
        if (deleted.has(path)) return problem(404)
        if (path === "tatuadores/1/atividades") return json(db.atividades)
        if (path === "anamneses/6/download" || path === "anamneses/6/documento-assinado/download")
          return route.fulfill({
            contentType: "application/pdf",
            body: "%PDF-1.4\n%%EOF",
          })
        if (resource === "clientes" && child === "conversa")
          return json({ status: "NAO_CONFIGURADA" })
        if (path === "dashboard") return json({ alertas: [] })
        if (
          [
            "follow-ups",
            "projetos/3/imagens",
            "projetos/3/anamneses",
            "projetos/20/imagens",
            "projetos/20/anamneses",
          ].includes(path)
        )
          return json([])
        if (rows && !id)
          return json({
            content: rows,
            totalPages: 1,
            totalElements: rows.length,
          })
        const row = rows?.find((item) => item.id === Number(id))
        if (row && !child) return json(row)
      }
      if (rows && !child) {
        if (method === "POST" && !id) {
          const data = req.postDataJSON()
          if (resource === "projetos" && data.valorSinal > data.valorTotal)
            return problem(422, {
              type: "https://kawz-tattoo-api.local/erros/regra-violada",
              detail: "O sinal não pode ser maior que o valor total",
            })
          const row = { ...data, id: nextId++ }
          rows.push(row)
          return json(row)
        }
        const index = rows.findIndex((item) => item.id === Number(id))
        if (index >= 0 && method === "PUT")
          return json(Object.assign(rows[index], req.postDataJSON()))
        if (index >= 0 && method === "DELETE") {
          deleted.add(path)
          rows.splice(index, 1)
          return route.fulfill({ status: 204 })
        }
      }
      errors.push(method + " " + path)
      return route.fulfill({ status: 404 })
    })
    await page.goto("/")
    await use(page)
    expect(errors).toEqual([])
  },
})
