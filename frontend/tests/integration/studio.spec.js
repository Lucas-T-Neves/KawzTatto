import { test, expect } from "@playwright/test"
import { randomUUID } from "node:crypto"

const button = (page, name) => page.getByRole("button", { name })
const nav = (page, name) =>
  page.getByRole("link", { name, exact: true }).click()
const password = "Teste-integracao-2026!"
const authPath = "/api/v1/tatuadores/autenticacao"

test.beforeEach(async ({ page }) => {
  page.on("response", (response) => {
    if (!response.ok() && response.url().includes("/api/"))
      console.log(new URL(response.url()).pathname, response.status())
  })
})
async function enter(page, email, register = false) {
  if (register) {
    await button(page, "Cadastrar").click()
    await page.getByPlaceholder("Seu nome").fill("Teste")
  }
  await page.getByPlaceholder("seu@email.com").fill(email)
  await page.getByPlaceholder("Sua senha").fill(password)
  const auth = page.waitForResponse(
    (r) =>
      r.url().endsWith(authPath) ||
      (r.url().endsWith("/api/v1/tatuadores") && !r.ok()),
    { timeout: 40000 },
  )
  await button(page, register ? "Cadastrar e entrar" : "Entrar").click()
  const response = await auth
  expect(response.status()).toBe(200)
  const data = await response.json()
  expect(data.autenticado).toBe(true)
  expect(Boolean(data.token)).toBe(true)
  return { Authorization: "Bearer " + data.token }
}

test("cadastro, JWT e dashboard reais", async ({ page, request }) => {
  expect((await request.get("/api/v1/clientes")).status()).toBe(401)
  await page.goto("/")
  const responses = []
  page.on("response", (r) => {
    if (r.url().endsWith("/api/v1/dashboard")) responses.push(r.status())
  })
  await enter(page, randomUUID() + "@example.com", true)
  await expect(page.getByText("Olá, Teste!")).toBeVisible()
  await expect.poll(() => responses).toContain(200)
})
async function addClient(page, name) {
  await nav(page, "Clientes")
  await button(page, /Novo cliente/).click()
  await page.getByPlaceholder("Nome completo").fill(name)
  await button(page, "Continuar").click()
  await button(page, "Finalizar cadastro").click()
  await expect(page.getByRole("heading", { name })).toBeVisible()
}

async function addProject(page) {
  await nav(page, "Projetos")
  await button(page, /Novo projeto/).click()
  await page.getByPlaceholder("Nome", { exact: true }).fill("Sol")
  await page.getByRole("combobox", { name: /Cliente/ }).click()
  await page.getByRole("option", { name: /Ana Teste/ }).click()
  await button(page, "Continuar").click()
  await button(page, "Continuar").click()
  await page.getByPlaceholder("Valor total").fill("600")
  await page.getByPlaceholder("Sinal obrigatório").fill("100")
  await page.getByPlaceholder("Sessões estimadas").fill("2")
  await button(page, "Continuar").click()
  await button(page, "Finalizar cadastro").click()
  await expect(page.getByRole("heading", { name: "Sol" })).toBeVisible()
  return Number(new URL(page.url()).pathname.split("/").pop())
}

async function get(request, headers, path) {
  const res = await request.get("/api/v1/" + path, { headers })
  expect(res.status(), path).toBe(200)
  return res.json()
}

test("clientes: inserir, editar, recuperar após novo login e excluir", async ({
  page,
  request,
}) => {
  const email = randomUUID() + "@example.com"
  await page.goto("/")
  await enter(page, email, true)
  await addClient(page, "Bia Teste")
  await button(page, "Editar dados").click()
  await page.getByPlaceholder("Nome completo").fill("Bia Silva")
  await button(page, "Continuar").click()
  await button(page, "Salvar alterações").click()
  await expect(page.getByRole("heading", { name: "Bia Silva" })).toBeVisible()
  await button(page, "Sair").click()
  await page.reload()
  const headers = await enter(page, email)
  await expect(page.getByRole("heading", { name: "Bia Silva" })).toBeVisible()
  const { content } = await get(request, headers, "clientes")
  expect(content.map((c) => c.nome)).toEqual(["Bia Silva"])
  page.once("dialog", (dialog) => dialog.accept())
  await button(page, "Excluir cliente").click()
  await expect(page).toHaveURL(/clientes$/)
  expect((await get(request, headers, "clientes")).content).toEqual([])
})

test("financeiro: projeto vinculado, entrada, saída e saldo após recarregar", async ({
  page,
  request,
}) => {
  const email = randomUUID() + "@example.com"
  await page.goto("/")
  const headers = await enter(page, email, true)
  await addClient(page, "Ana Teste")
  const id = await addProject(page)
  const client = (await get(request, headers, "clientes")).content[0]
  expect(await get(request, headers, "projetos/" + id)).toMatchObject({
    clienteId: client.id,
    valorTotal: 600,
  })
  await nav(page, "Financeiro")
  for (const [label, value] of [
    ["Registrar pagamento", "180"],
    ["Registrar gasto", "30"],
  ]) {
    await button(page, "Adicionar registro financeiro").click()
    await page.getByText(label, { exact: true }).click()
    await page.getByRole("combobox", { name: /Projeto/ }).click()
    await page.getByRole("option", { name: /Sol/ }).click()
    if (label === "Registrar gasto")
      await page.getByPlaceholder("Descrição").fill("Material")
    await button(page, "Continuar").click()
    await page.getByPlaceholder("Valor", { exact: true }).fill(value)
    await button(page, "Continuar").click()
    await button(page, "Finalizar cadastro").click()
    await expect(page.getByRole("dialog")).toHaveCount(0)
  }
  await page.reload()
  await enter(page, email)
  await expect(page.getByText(/150,00/).first()).toBeVisible()
  const { content } = await get(request, headers, "movimentacoes")
  expect(content).toHaveLength(2)
  expect(content.every((m) => m.projetoId === id)).toBe(true)
})

test("agenda: cadastrar evento e recuperar no dia após novo login", async ({
  page,
}) => {
  const email = randomUUID() + "@example.com"
  await page.goto("/")
  await enter(page, email, true)
  await nav(page, "Agenda")
  await button(page, /^Dia$/).click()
  await button(page, /Nova atividade em .* às 15:00/).press("Enter")
  await page.getByPlaceholder("Título da atividade").fill("Consulta inicial")
  await button(page, "Finalizar cadastro").click()
  await expect(page.getByText(/Consulta inicial/).first()).toBeVisible()
  await page.reload()
  await enter(page, email)
  await button(page, /^Dia$/).click()
  await expect(page.getByText(/Consulta inicial/).first()).toBeVisible()
})

test("diagnóstico: comparar as regras de agenda da demonstração com a API", async ({
  page,
  request,
}) => {
  await page.goto("/")
  const headers = await enter(page, randomUUID() + "@example.com", true)
  await addClient(page, "Ana Teste")
  const projetoId = await addProject(page)
  const project = await get(request, headers, "projetos/" + projetoId)
  expect((await get(request, headers, "movimentacoes")).content).toEqual([])
  const session = await request.post("/api/v1/sessoes", {
    headers,
    data: {
      projetoId,
      dataHorario: "2032-06-15T10:00:00",
      localAtendimento: "Mauá",
      statusSessao: "Confirmada",
    },
  })
  const event = {
    tatuadorId: project.tatuadorId,
    tipo: "EVENTO",
    titulo: "Consulta",
    descricao: "Consulta",
    data: "2032-06-16",
    inicio: "10:00",
    termino: "11:00",
  }
  const first = await request.post("/api/v1/atividades", {
    headers,
    data: event,
  })
  expect(first.status()).toBe(201)
  const overlap = await request.post("/api/v1/atividades", {
    headers,
    data: { ...event, titulo: "Reunião", inicio: "10:30", termino: "11:30" },
  })
  for (const [name, response] of [
    ["Sessão confirmada sem sinal", session],
    ["Eventos sobrepostos", overlap],
  ]) {
    console.log(name, response.status())
    expect.soft([409, 422], name).toContain(response.status())
  }
})
