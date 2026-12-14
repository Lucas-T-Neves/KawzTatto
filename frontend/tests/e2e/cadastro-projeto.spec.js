import { test, expect, login, button, nav } from "./fixture.js"

const field = (page, label) =>
  label === "Descrição da arte"
    ? page.getByRole("textbox", { name: label })
    : page.getByPlaceholder(label, { exact: true })
const next = (page) => button(page, "Continuar").click()
const finish = (page) => button(page, "Finalizar cadastro").click()
const project = "Jardim de lírios"
const folder = "https://example.org/jardim"
const combo = (page, name) => page.getByRole("combobox", { name })
async function select(page, label, value) {
  await combo(page, label).click()
  await page.getByRole("option", { name: value, exact: true }).click()
}

async function open(page) {
  await login(page)
  await nav(page, "Projetos")
  await button(page, /Novo projeto/).click()
}

async function budget(page, total, deposit, sessions) {
  await field(page, "Valor total").fill(total)
  await field(page, "Sinal obrigatório").fill(deposit)
  await field(page, "Sessões estimadas").fill(sessions)
}

async function evidence(page, id, title, check) {
  await test.step("CT-PROJ-" + id + " " + title, async () => {
    await check()
    const name = "14_H" + (17 + Number(id)) + "_CT-PROJ-" + id + ".png"
    const path = test.info().outputPath(name)
    await page.screenshot({ path, fullPage: true, animations: "disabled" })
    await test.info().attach(name, { path, contentType: "image/png" })
  })
}

test.describe.configure({ timeout: 180000 })
test.use({ viewport: { width: 1440, height: 1000 }, locale: "pt-BR", actionTimeout: 25000 })

test("projetos: cadastro pela lista e vínculo com cliente", async ({
  page,
}) => {
  await login(page)
  await nav(page, "Projetos")
  await evidence(page, "01", "botão de cadastro", async () => {
    await expect(button(page, /Novo projeto/)).toBeVisible()
    await expect(button(page, /Novo projeto/)).toBeEnabled()
  })
  await evidence(page, "02", "identificação", async () => {
    await button(page, /Novo projeto/).click()
    await expect(field(page, "Nome")).toBeVisible()
  })
  await field(page, "Nome").fill(project)
  await select(page, /Cliente/, "Ana Teste")
  await evidence(page, "05", "opções de status", async () => {
    await combo(page, /Status/).click()
    await expect(page.getByRole("option")).toHaveText([
      "A iniciar",
      "Em andamento",
      "Finalizado",
      "Cancelado",
    ])
  })
  await page.getByRole("option", { name: "A iniciar" }).click()
  await evidence(page, "03", "avançar para características", async () => {
    await next(page)
    await expect(field(page, "Estilo")).toBeVisible()
  })
  const art = {
    "Descrição da arte": "Lírios em traço fino",
    Estilo: "Fine line",
    Tamanho: "15 cm",
    "Localização no corpo": "Braço",
    Complexidade: "Média",
    Cores: "Preto",
  }
  for (const [label, value] of Object.entries(art))
    await field(page, label).fill(value)
  await evidence(page, "09", "pasta", async () => {
    await field(page, "Link da pasta do projeto").fill(folder)
    await expect(field(page, "Link da pasta do projeto")).toHaveValue(folder)
  })
  await evidence(page, "06", "características", async () => {
    await next(page)
    await expect(field(page, "Valor total")).toBeVisible()
  })
  await evidence(page, "18", "voltar preservando dados", async () => {
    await button(page, /^Voltar$/).click()
    for (const [label, value] of Object.entries(art))
      await expect(field(page, label)).toHaveValue(value)
    await expect(field(page, "Link da pasta do projeto")).toHaveValue(folder)
  })
  await next(page)
  await evidence(page, "10", "orçamento válido", async () => {
    await budget(page, "1500", "300", "3")
    await next(page)
    await expect(button(page, "Finalizar cadastro")).toBeEnabled()
  })
  await evidence(page, "17", "lembretes", async () => {
    for (const label of [/Lembrete pré/, /Lembrete pós/]) {
      await select(page, label, "Sim")
      await expect(combo(page, label)).toContainText("Sim")
    }
  })
  await evidence(page, "20", "salvar", async () => {
    await finish(page)
    await expect(
      page.getByText("Projeto salvo com sucesso.", { exact: true }),
    ).toBeVisible()
  })
  await evidence(page, "21", "detalhes", async () => {
    await expect(page).toHaveURL(/projetos\/\d+$/)
    await expect(page.getByRole("heading", { name: project })).toBeVisible()
  })
  await page.reload()
  await login(page)
  await evidence(page, "22", "pesquisa na lista", async () => {
    await nav(page, "Projetos")
    await field(page, "Nome do projeto").fill(project)
    await expect(button(page, /Jardim de lírios/)).toBeVisible()
  })
  await evidence(page, "23", "vínculo", async () => {
    await nav(page, "Clientes")
    await button(page, /Ana Teste/).click()
    await expect(page.getByText(project, { exact: true })).toBeVisible()
  })
  await evidence(page, "24", "persistência", async () => {
    await nav(page, "Projetos")
    await button(page, /Jardim de lírios/).click()
    await expect(page.getByRole("heading", { name: project })).toBeVisible()
    await button(page, "Editar dados").click()
    await expect(field(page, "Nome")).toHaveValue(project)
    await expect(combo(page, /Cliente/)).toContainText("Ana Teste")
    await expect(combo(page, /Status/)).toContainText("A iniciar")
    await next(page)
    for (const [label, value] of Object.entries(art))
      await expect(field(page, label)).toHaveValue(value)
    await expect(field(page, "Link da pasta do projeto")).toHaveValue(folder)
    await next(page)
    for (const [label, value] of [
      ["Valor total", "1500"],
      ["Sinal obrigatório", "300"],
      ["Sessões estimadas", "3"],
    ])
      await expect(field(page, label)).toHaveValue(value)
    await next(page)
    for (const label of [/Lembrete pré/, /Lembrete pós/])
      await expect(combo(page, label)).toContainText("Sim")
  })
})

test("projetos: campos obrigatórios, prévia e cancelamento", async ({
  page,
}) => {
  await open(page)
  await evidence(page, "04", "cliente obrigatório", async () => {
    await next(page)
    await expect(
      page.getByText("Selecione o cliente do projeto."),
    ).toBeVisible()
  })
  await select(page, /Cliente/, "Ana Teste")
  await next(page)
  await evidence(page, "07", "nome e descrição vazios", async () => {
    await next(page)
    await expect(
      page.getByText("Informe a descrição do projeto."),
    ).toBeVisible()
  })
  await evidence(page, "08", "prévia da referência", async () => {
    await page.locator('dialog input[type="file"]').setInputFiles({
      name: "referencia.png",
      mimeType: "image/png",
      buffer: await page.locator("nav img").first().screenshot(),
    })
    await expect(page.getByAltText("Referência: referencia.png")).toBeVisible()
  })
  await field(page, "Descrição da arte").fill("Teste Cancelamento")
  await evidence(page, "19", "cancelar", async () => {
    await button(page, "Cancelar").click()
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await expect(button(page, /Novo projeto/)).toBeVisible()
    await expect(page.getByText("Teste Cancelamento")).toHaveCount(0)
  })
})

test("projetos: orçamento pela página do cliente", async ({ page }) => {
  await login(page)
  await nav(page, "Clientes")
  await button(page, /Ana Teste/).click()
  await button(page, "Cadastrar projeto").click()
  await field(page, "Nome").fill(project)
  await next(page)
  await next(page)
  for (const [id, total, deposit, sessions, message] of [
    ["11", "-100", "0", "3", "Informe valor total válido."],
    ["12", "1500", "-100", "3", "Informe valor de sinal válido."],
    ["14", "1500", "300", "0", "Informe sessões estimadas válidas."],
    ["15", "1500", "300", "-2", "Informe sessões estimadas válidas."],
  ]) {
    await evidence(page, id, message, async () => {
      await budget(page, total, deposit, sessions)
      await next(page)
      await expect(page.getByText(message, { exact: true })).toBeVisible()
    })
  }
  await evidence(page, "16", "sinal zero", async () => {
    await budget(page, "1500", "0", "3")
    await next(page)
    await expect(button(page, "Finalizar cadastro")).toBeEnabled()
  })
  for (const label of [/Lembrete pré/, /Lembrete pós/])
    await select(page, label, "Sim")
  await finish(page)
  await expect(page.getByRole("heading", { name: project })).toBeVisible()
  await expect(
    page.getByText("Ana Teste", { exact: true }).first(),
  ).toBeVisible()
})

test("projetos: sinal acima do total (API simulada)", async ({ page }) => {
  await open(page)
  await field(page, "Nome").fill(project)
  await select(page, /Cliente/, "Ana Teste")
  await next(page)
  await next(page)
  await budget(page, "500", "600", "2")
  await next(page)
  const detail = "O sinal não pode ser maior que o valor total"
  await evidence(page, "13", "rejeição do servidor", async () => {
    await finish(page)
    await expect(page.getByText(detail).first()).toBeVisible()
    await expect(button(page, "Finalizar cadastro")).toBeVisible()
  })
})
