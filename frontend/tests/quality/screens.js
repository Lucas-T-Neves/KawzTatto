import { button, nav, login, expect } from "../e2e/fixture.js"

export async function screens(page, check) {
  const capture = async (name) => {
    await expect(page.getByText(/Carregando/)).toHaveCount(0)
    await page.evaluate(() => document.fonts.ready)
    await check(name)
  }
  await expect(button(page, "Entrar")).toBeVisible()
  await capture("login")
  await login(page)
  await expect(page.getByText("Olá, Teste!")).toBeVisible()
  await capture("inicio")
  for (const [section, marker] of [
    ["Agenda", button(page, "Hoje")],
    ["Financeiro", page.getByText(/330,00/).first()],
    ["Projetos", button(page, /Lua Azul/).first()],
    ["Clientes", button(page, /Ana Teste/).first()],
  ]) {
    await nav(page, section)
    await expect(marker).toBeVisible()
    await capture(section.toLowerCase())
    if (section === "Projetos") {
      await marker.click()
      await expect(button(page, "Adicionar referência")).toBeEnabled()
      await expect(button(page, "Opções de anamnese")).toBeEnabled()
      await capture("projeto")
    }
  }
  await button(page, /Novo cliente/).click()
  await expect(page.getByPlaceholder("Nome completo")).toBeVisible()
  await capture("cadastro")
}
