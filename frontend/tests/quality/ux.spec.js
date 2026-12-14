import { test, expect, login, button, nav } from "../e2e/fixture.js"

test("agenda e financeiro anunciam as datas em português", async ({ page }) => {
  await login(page)
  await nav(page, "Agenda")
  await expect(button(page, /^1 de junho de 2026$/)).toHaveText("1")
  await nav(page, "Financeiro")
  await expect(button(page, /^junho de 2026, selecionar mês$/i)).toHaveText(/junho de 2026/i)
})

test("Dados usa as mesmas cores do botão principal em clientes e projetos", async ({ page }) => {
  const colors = (element) => element.evaluate(node => {
    const { backgroundColor, color } = getComputedStyle(node)
    return { backgroundColor, color }
  })
  const primary = await colors(button(page, "Entrar"))
  await login(page)
  for (const [section, label] of [["Clientes", /Ana Teste/], ["Projetos", /Lua Azul/]]) {
    await nav(page, section)
    await button(page, label).first().click()
    const tab = button(page, /^Dados$/)
    await expect(tab).toBeVisible()
    await expect.poll(() => colors(tab)).toEqual(primary)
  }
})

test("login só com teclado, mostrar senha e corrigir erro", async ({
  page,
}) => {
  const key = (key) => page.keyboard.press(key)
  const email = page.getByPlaceholder("seu@email.com")
  const password = page.getByPlaceholder("Sua senha")
  await key("Tab")
  await expect(email).toBeFocused()
  await page.keyboard.type("teste@example.com")
  await key("Tab")
  await expect(password).toBeFocused()
  await page.keyboard.type("incorreta")
  await key("Tab")
  await expect(button(page, "Mostrar senha")).toBeFocused()
  await key("Space")
  await expect(password).toHaveAttribute("type", "text")
  await key("Space")
  await expect(password).toHaveAttribute("type", "password")
  await key("Shift+Tab")
  await key("Enter")
  await expect(page.getByText(/E-mail ou senha incorretos/)).toBeVisible()
  await expect(email).toHaveValue("teste@example.com")
  await password.focus()
  await key("ControlOrMeta+a")
  await page.keyboard.type("teste12345")
  await key("Enter")
  await expect(page.getByText("Olá, Teste!")).toBeVisible()
})

test("modal contém o foco, fecha com Escape e devolve o foco", async ({
  page,
}) => {
  await login(page)
  await nav(page, "Clientes")
  const opener = button(page, /Novo cliente/)
  await opener.press("Enter")
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await expect(dialog.locator(":focus")).toHaveCount(1)
  const reached = new Set()
  for (const key of ["Shift+Tab", ...Array(12).fill("Tab")]) {
    await page.keyboard.press(key)
    // O navegador pode levar o foco para a barra de endereço no limite do diálogo.
    const state = await dialog.evaluate((element) => {
      const active = document.activeElement
      return {
        inside: element.contains(active),
        browser: !document.hasFocus(),
        label:
          active.placeholder || active.textContent?.trim() || active.tagName,
      }
    })
    expect(
      state.inside || state.browser,
      "Foco fora do diálogo: " + state.label,
    ).toBe(true)
    if (state.inside) reached.add(state.label)
  }
  expect([...reached]).toEqual(
    expect.arrayContaining(["Nome completo", "Continuar", "Cancelar"]),
  )
  if (!(await page.evaluate(() => document.hasFocus())))
    await page.keyboard.press("Tab")
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
})

test("cadastro inválido, correção, voltar e cancelar sem salvar", async ({
  page,
}) => {
  await login(page)
  await nav(page, "Clientes")
  const writes = []
  page.on("request", (req) => {
    if (req.method() === "POST" && req.url().endsWith("/clientes"))
      writes.push(req.url())
  })
  await button(page, /Novo cliente/).click()
  await button(page, "Continuar").click()
  await expect(page.getByText("Informe o nome do cliente.")).toBeVisible()
  const name = page.getByPlaceholder("Nome completo")
  await name.fill("Rascunho")
  await button(page, "Continuar").click()
  await button(page, "Voltar").click()
  await expect(name).toHaveValue("Rascunho")
  await button(page, "Cancelar").click()
  await expect(page.getByRole("dialog")).toBeHidden()
  expect(writes).toEqual([])
})

test("escolher cliente com teclado no cadastro de projeto", async ({
  page,
}) => {
  await login(page)
  await nav(page, "Projetos")
  await expect(button(page, /Lua Azul/).first()).toBeVisible()
  await button(page, /Novo projeto/).click()
  const client = page.getByRole("combobox", { name: /Cliente/ })
  await client.press("ArrowDown")
  await expect(page.getByRole("option", { name: /Ana Teste/ })).toBeVisible()
  await expect(page.getByRole("option", { name: "Selecione" })).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("option", { name: /Ana Teste/ })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(client).toContainText("Ana Teste")
  await expect(client).toHaveAttribute("aria-expanded", "false")
})

test("busca vazia, recuperação e navegação pelo histórico", async ({
  page,
}) => {
  await login(page)
  await nav(page, "Clientes")
  const search = page.getByRole("textbox", { name: "Pesquisar" })
  const row = button(page, /Ana Teste/)
  await expect(row).toBeVisible()
  await search.fill("inexistente")
  await expect(row).toBeHidden()
  await search.clear()
  await row.press("Enter")
  await expect(page).toHaveURL(/clientes\/2$/)
  await page.goBack()
  await expect(row).toBeVisible()
})
