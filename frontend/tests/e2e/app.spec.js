import { test, expect, login, button, nav } from "./fixture.js"

test("senha incorreta, login, dashboard e logout", async ({ page }) => {
  await login(page, "invalida")
  await expect(page.getByText(/E-mail ou senha incorretos/)).toBeVisible()
  await login(page)
  await expect(page.getByText("Olá, Teste!")).toBeVisible()
  await button(page, "Sair").click()
  await expect(button(page, "Entrar")).toBeVisible()
})

test("cliente: cadastrar, alterar e excluir", async ({ page }) => {
  await login(page)
  await nav(page, "Clientes")
  await button(page, /Novo cliente/).click()
  await page.getByPlaceholder("Nome completo").fill("Bia Teste")
  await button(page, "Continuar").click()
  await button(page, "Finalizar cadastro").click()
  await expect(page.getByRole("heading", { name: "Bia Teste" })).toBeVisible()
  await button(page, "Editar dados").click()
  await page.getByPlaceholder("Nome completo").fill("Bia Silva")
  await button(page, "Continuar").click()
  await button(page, "Salvar alterações").click()
  await expect(page.getByText("Bia Silva").first()).toBeVisible()
  page.once("dialog", (dialog) => dialog.accept())
  await button(page, "Excluir cliente").click()
  await expect(page).toHaveURL(/clientes$/)
  await expect(button(page, /Ana Teste/)).toBeVisible()
  await expect(page.getByText("Bia Silva")).toHaveCount(0)
})

test("financeiro: saldo de receitas menos despesas", async ({ page }) => {
  await login(page)
  await nav(page, "Financeiro")
  for (const amount of ["450,00", "120,00", "330,00"])
    await expect(page.getByText(amount, { exact: false }).first()).toBeVisible()
})

async function openProject(page) {
  await login(page)
  await nav(page, "Projetos")
  await button(page, /Lua Azul/)
    .first()
    .click()
  await expect(page).toHaveURL(/projetos\/3/)
}

test("galeria: enviar e ampliar referência", async ({ page }) => {
  await openProject(page)
  await expect(button(page, "Adicionar referência")).toBeEnabled()
  const chooser = page.waitForEvent("filechooser")
  await button(page, "Adicionar referência").click()
  await (await chooser).setFiles({
    name: "lua.png",
    mimeType: "image/png",
    buffer: await page.locator("nav img").first().screenshot(),
  })
  await button(page, "Ampliar imagem").click()
  await expect(
    page.getByRole("dialog", { name: "Imagem de referência ampliada" }),
  ).toBeVisible()
})

test("anamnese: gerar e baixar arquivo da sessão", async ({ page }) => {
  await openProject(page)
  await button(page, "Opções de anamnese").click()
  await page.getByText("Baixar anamnese", { exact: true }).click()
  await page.getByRole("combobox", { name: /Sessão correspondente/ }).click()
  await page.getByRole("option").first().click()
  await page.getByLabel("Data de nascimento").fill("1995-06-12")
  await page.getByLabel("Ocupação").fill("Designer")
  await page.getByLabel("RG", { exact: true }).fill("123")
  await page.getByLabel("Endereço").fill("Rua A")
  await page.getByRole("combobox", { name: /WhatsApp/ }).click()
  await page.getByRole("option", { name: "Não", exact: true }).click()
  const creation = page.waitForRequest("**/sessoes/4/anamnese")
  const request = page.waitForRequest("**/anamneses/6/pdf")
  const file = page.waitForEvent("download", { timeout: 6000 })
  await button(page, "Gerar e baixar PDF").click()
  expect((await creation).postDataJSON()).toMatchObject({
    dataNascimento: "1995-06-12", ocupacao: "Designer", rg: "123", endereco: "Rua A", whatsapp: false,
  })
  expect((await request).postData()).toBeFalsy()
  expect((await file).suggestedFilename()).toBe("anamnese-6.pdf")
  await page.getByRole("button", { name: /Anamnese ·/ }).click()
  await button(page, "Preencher cópia").click()
  await expect(page.getByLabel("Ocupação")).toHaveValue("Designer")
  await expect(page.getByRole("combobox", { name: /WhatsApp/ })).toHaveText("Não")
  await page.getByLabel("Ocupação").fill("Arquiteta")
  const copy = page.frameLocator('iframe[title="Cópia da anamnese"]')
  await expect(copy.locator("body")).toContainText("Arquiteta")
  await expect(copy.locator("body")).toContainText("12/06/1995")
  await copy.locator("body").evaluate(() => {
    window.print = () => { document.body.dataset.printed = "true" }
  })
  await button(page, "Imprimir ou salvar cópia").click()
  await expect(copy.locator("body")).toHaveAttribute("data-printed", "true")
  await page.getByRole("dialog").getByRole("button", { name: "Voltar" }).click()
  await button(page, "Baixar ficha original").waitFor()
})

test("projetos: criar e editar", async ({ page }) => {
  await login(page)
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
  await button(page, "Editar dados").click()
  await page.getByPlaceholder("Nome", { exact: true }).fill("Sol Azul")
  for (let i = 0; i < 3; i++) await button(page, "Continuar").click()
  await button(page, "Salvar alterações").click()
  await expect(page.getByRole("heading", { name: "Sol Azul" })).toBeVisible()
})

test("agenda: cadastrar evento e exibir conflito de horário", async ({
  page,
}) => {
  await login(page)
  await button(page, "Ver agenda").click()
  await expect(page).toHaveURL(/agenda/)
  await button(page, /^Dia$/).click()
  const slot = button(page, /Nova atividade em .* às 15:00/)
  const create = async (title) => {
    // O evento ocupa o espaço clicável depois do primeiro cadastro.
    await slot.press("Enter")
    await page.getByPlaceholder("Título da atividade").fill(title)
    await button(page, "Finalizar cadastro").click()
  }
  await create("Consulta inicial")
  await expect(
    page.getByText("Consulta inicial", { exact: false }).first(),
  ).toBeVisible()
  await create("Outro evento")
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "conflito",
  )
})

test("celular: navegar até clientes sem rolagem horizontal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page)
  await expect(page.getByText("Olá, Teste!")).toBeVisible()
  await nav(page, "Clientes")
  await expect(button(page, /Ana Teste/)).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390)
})
test("financeiro: registrar pagamento e gasto e recalcular saldo", async ({
  page,
}) => {
  await login(page)
  await nav(page, "Financeiro")
  const register = async (label, value) => {
    await button(page, "Adicionar registro financeiro").click()
    await page.getByText(label, { exact: true }).click()
    await page.getByRole("combobox", { name: /Projeto/ }).click()
    await page.getByRole("option", { name: /Lua Azul/ }).click()
    if (label === "Registrar gasto")
      await page.getByPlaceholder("Descrição").fill("Material")
    await button(page, "Continuar").click()
    await page.getByPlaceholder("Valor", { exact: true }).fill(value)
    await button(page, "Continuar").click()
    await button(page, "Finalizar cadastro").click()
    await expect(page.getByRole("dialog")).toHaveCount(0)
  }
  await register("Registrar pagamento", "80")
  await expect(page.getByText(/410,00/).first()).toBeVisible()
  await register("Registrar gasto", "30")
  await expect(page.getByText(/380,00/).first()).toBeVisible()
})
