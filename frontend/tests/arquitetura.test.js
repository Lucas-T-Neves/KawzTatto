import { strict as assert } from "node:assert"
import { readdirSync, readFileSync, existsSync } from "node:fs"
import { posix as caminho } from "node:path"
import { test } from "node:test"
import ts from "typescript"

const camadas = ["shared", "entities", "features", "widgets", "pages", "app"]
const raiz = new URL("../src/", import.meta.url)

test("importações respeitam as camadas e a interface pública de cada módulo", () => {
  const erros = []
  for (const arquivo of readdirSync(raiz, { recursive: true })) {
    const origem = arquivo.replaceAll("\\", "/")
    if (!/\.jsx?$/.test(origem) || origem.endsWith(".test.js")) continue
    const [camada, modulo] = origem.split("/")
    const codigo = readFileSync(new URL(origem, raiz), "utf8")
    for (const { fileName } of ts.preProcessFile(codigo, true, true)
      .importedFiles) {
      if (!fileName.startsWith(".") && !fileName.startsWith("@/")) continue
      const destino = fileName.startsWith("@/")
        ? fileName.slice(2)
        : caminho.join(caminho.dirname(origem), fileName)
      const [alvo, outroModulo] = destino.split("/")
      if (
        camada === alvo &&
        (modulo === outroModulo || ["app", "shared"].includes(alvo))
      )
        continue
      if (
        !camadas.includes(alvo) ||
        camadas.indexOf(alvo) >= camadas.indexOf(camada)
      ) {
        erros.push(`${origem} não pode importar ${destino}`)
      } else if (
        alvo !== "shared" &&
        destino !== `${alvo}/${outroModulo}/index.js`
      ) {
        erros.push(
          `${origem} deve usar a interface pública de ${alvo}/${outroModulo}`,
        )
      }
    }
  }
  assert.deepEqual(erros, [])
})

test("as páginas usam nomes correspondentes para Model, ViewModel, View e CSS", () => {
  const paginas = new URL("pages/", raiz)
  for (const pasta of readdirSync(paginas, { withFileTypes: true })) {
    if (!pasta.isDirectory()) continue
    const nome = pasta.name
      .split("-")
      .map((parte) => parte[0].toUpperCase() + parte.slice(1))
      .join("")
    const modelo = nome[0].toLowerCase() + nome.slice(1)
    for (const arquivo of [
      "index.js",
      "model/" + modelo + "Model.js",
      "viewmodel/use" + nome + "ViewModel.js",
      "view/" + nome + "View.jsx",
      "view/" + nome + "View.module.css",
    ]) {
      const relativo = pasta.name + "/" + arquivo
      assert.ok(
        existsSync(new URL(relativo, paginas)),
        "Arquivo ausente em pages/" + relativo,
      )
    }
  }
})
