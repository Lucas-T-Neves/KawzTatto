import { strict as assert } from "node:assert"
import { test, beforeEach, afterEach } from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import {
  Button,
  IconButton,
  InputField,
  TextareaField,
  SelectField,
  Modal,
  SidebarNavigation,
} from "./index.jsx"
import App from "../App.jsx"
import LocalAccess from "../features/auth/view/LocalAccess.jsx"
import Workspace from "../views/Workspace.jsx"
import ProjectAnamneses, { AnamneseSessionPicker } from "../features/anamneses/view/ProjectAnamneses.jsx"
import ClientDetailView from "../features/clients/view/ClientDetailView.jsx"
import StudioEditorDialog from "../features/studio/view/StudioEditorDialog.jsx"
import { fields } from "../features/studio/model/editorFields.js"
import { getFormSteps } from "../features/studio/model/formConfiguration.js"
import FinanceActions from "../features/finance/view/FinanceActions.jsx"

const render = (component, props, ...children) =>
  renderToStaticMarkup(createElement(component, props, ...children))
let previousWindow
let previousStorage
beforeEach(() => {
  previousWindow = globalThis.window
  previousStorage = globalThis.localStorage
  const memory = new Map()
  const storage = {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => {
      memory.set(key, value)
    },
    removeItem: (key) => {
      memory.delete(key)
    },
  }
  globalThis.localStorage = storage
  globalThis.window = { localStorage: storage }
})
afterEach(() => {
  if (previousWindow === undefined) delete globalThis.window
  else globalThis.window = previousWindow
  if (previousStorage === undefined) delete globalThis.localStorage
  else globalThis.localStorage = previousStorage
})

test("local buttons preserve events, content wrappers and explicit form behavior", () => {
  const onClick = () => {}
  const button = Button({ children: "Salvar", onClick })
  assert.equal(button.type, "button")
  assert.equal(button.props.type, "button")
  assert.equal(button.props.onClick, onClick)
  const html = render(Button, { type: "submit", variant: "neutral" }, "Entrar")
  assert.match(html, /type="submit"/)
  assert.match(html, /data-variant="neutral"/)
  assert.match(html, />Entrar<\/span>/)
})

test("icon buttons retain accessible labels and disabled state", () => {
  const html = render(IconButton, {
    "aria-label": "Adicionar",
    disabled: true,
    icon: createElement("span", null, "+"),
  })
  assert.match(html, /aria-label="Adicionar"/)
  assert.match(html, /disabled=""/)
})

test("text inputs and textareas associate labels and descriptions", () => {
  const input = render(InputField, {
    id: "client-name",
    label: "Nome",
    value: "Ana",
    description: "Nome do cliente",
    onChange() {},
  })
  assert.match(input, /for="client-name"/)
  assert.match(input, /value="Ana"/)
  assert.match(input, /aria-describedby="client-name-description"/)
  const decorativeSuffix = render(InputField, {
    id: "weight",
    label: "Peso",
    value: "1.2",
    suffix: "kg",
    onChange() {},
  })
  assert.match(decorativeSuffix, /aria-hidden="true">kg<\/span>/)
  const interactiveSuffix = render(InputField, {
    id: "password",
    label: "Senha",
    type: "password",
    suffixInteractive: true,
    suffix: createElement("button", { "aria-label": "Mostrar senha", type: "button" }, "ver"),
    onChange() {},
  })
  assert.match(interactiveSuffix, /aria-label="Mostrar senha"/)
  const textarea = render(TextareaField, {
    id: "notes",
    label: "Observações",
    value: "Preferências",
    onChange() {},
  })
  assert.match(textarea, /for="notes"/)
  assert.match(textarea, />Preferências<\/textarea>/)
})

test("file inputs are uncontrolled even when a value is supplied", () => {
  const html = render(InputField, {
    type: "file",
    label: "Referência",
    value: "must-not-be-written",
    accept: "image/png",
  })
  assert.match(html, /type="file"/)
  assert.doesNotMatch(html, /value=/)
})

test("local selectors expose a labeled combobox and native popover options", () => {
  const html = render(SelectField, {
    label: "Status",
    value: "active",
    onChange() {},
    options: [
      { value: "active", label: "Em andamento" },
      { value: "done", label: "Finalizado" },
    ],
  })
  assert.match(html, /role="combobox"/)
  assert.match(html, /aria-expanded="false"/)
  assert.match(html, /popover="auto"/)
  assert.match(html, /role="listbox"/)
  assert.equal((html.match(/role="option"/g) || []).length, 2)
  assert.match(html, /aria-selected="true"/)
})

test("modal and sidebar render native accessible boundaries", () => {
  const html = render(
    Modal,
    {
      isOpen: true,
      title: "Cadastrar cliente",
      onClose() {},
      footer: createElement(Button, null, "Salvar"),
    },
    "Dados pessoais",
  )
  assert.match(html, /<dialog/)
  assert.match(html, /aria-labelledby=/)
  assert.match(html, /Cadastrar cliente/)
  assert.match(html, /aria-label="Fechar janela"/)
  assert.match(html, /Dados pessoais/)
  const closed = render(Modal, { isOpen: false, onClose() {} }, "Não exibir")
  assert.doesNotMatch(closed, /Não exibir/)
  const nav = render(SidebarNavigation, { footer: "Sair" }, "Clientes")
  assert.match(nav, /<nav aria-label="Navegação principal"/)
  assert.match(nav, /Clientes/)
  assert.match(nav, /Sair/)
})

test("anamnese session picker shows existing fichas and omits cancelled sessions without one", () => {
  const sessions = [
    { id: 11, dataHorario: "2026-12-10T09:00:00", statusSessao: "CONFIRMADA" },
    { id: 12, dataHorario: "2026-12-10T10:00:00", statusSessao: "CANCELADA" },
    { id: 13, dataHorario: "2026-12-10T11:00:00", statusSessao: "CONFIRMADA" },
  ]
  const html = render(AnamneseSessionPicker, {
    sessions,
    records: new Map([["13", { sessaoId: 13 }]]),
  })
  assert.match(html, /role="combobox"/)
  assert.match(html, /09:00/)
  assert.match(html, /11:00 · Ficha cadastrada/)
  assert.doesNotMatch(html, /10:00/)
})

test("anamnese card places its add menu in the heading using the same popover trigger as finance", () => {
  const html = render(ProjectAnamneses, { projectId: "11", token: "token-test" })
  assert.match(html, /Anamnese<\/div><div><button[^>]+aria-label="Opções de anamnese"/)
  assert.match(html, /type="file" accept="\.pdf,application\/pdf"/)
  const finance = render(FinanceActions, { onCreate() {} })
  assert.match(finance, /aria-haspopup="dialog"/)
  assert.match(finance, /Registrar pagamento/)
  assert.match(finance, /Registrar gasto/)
})

test("API login renders with local controls", () => {
  const html = render(LocalAccess, { onEnter() {} })
  assert.match(html, /Bem-vindo de volta/)
  assert.match(html, /type="email"/)
  assert.match(html, /type="password"/)
  assert.match(html, /aria-label="Mostrar senha"/)
  assert.match(html, /type="submit"/)
})

test("authenticated home keeps navigation without claiming simulated records", () => {
  const html = render(MemoryRouter, { initialEntries: ["/inicio"] }, createElement(Workspace, {
    profile: { name: "Tatuador", token: "token-test" }, page: "Início", onExit() {},
  }))
  assert.match(html, /Olá, Tatuador!/)
  assert.match(html, /Navegação principal/)
  assert.match(html, /Próximos compromissos/)
  assert.match(html, /Compromissos indisponíveis no momento/)
  assert.match(html, /aria-label="Lembretes de sessão"/)
  assert.match(html, /Carregando lembretes de sessão/)
  assert.doesNotMatch(html, /Lua botânica|Tudo em ordem por aqui/)
  assert.match(html, /Sair/)
  assert.match(html, /href="\/clientes"/)
  assert.match(html, /href="\/agenda"/)
})

test("direct URLs determine the rendered page and unknown URLs show recovery link", () => {
  const profile = { name: "Tatuador", token: "token-test" }
  const agenda = render(MemoryRouter, { initialEntries: ["/agenda"] }, createElement(Workspace, { profile, page: "Agenda", onExit() {} }))
  assert.match(agenda, /page-agenda/)
  assert.match(agenda, /agenda está indisponível no momento/i)
  const missing = render(MemoryRouter, { initialEntries: ["/nao-existe"] }, createElement(App))
  assert.match(missing, /Serviço indisponível|Bem-vindo de volta/)
})

test("projects and finance screens show empty states when data is unavailable", () => {
  const profile = { name: "Tatuador", token: "token-test" }
  const projects = render(
    MemoryRouter,
    { initialEntries: ["/projetos"] },
    createElement(Workspace, { profile, page: "Projetos", onExit() {} }),
  )
  assert.match(projects, /Projetos/)
  const finance = render(
    MemoryRouter,
    { initialEntries: ["/financeiro"] },
    createElement(Workspace, { profile, page: "Financeiro", onExit() {} }),
  )
  assert.match(finance, /Financeiro/)
  assert.match(finance, /Pendências do mês/)
})

test("client detail keeps all panels visible without API detail data", () => {
  const profile = { name: "Tatuador", token: "token-test" }
  const html = render(
    MemoryRouter,
    { initialEntries: ["/clientes/cliente-sem-api"] },
    createElement(
      Routes,
      null,
      createElement(Route, {
        path: "/clientes/:id",
        element: createElement(Workspace, { profile, page: "Clientes", onExit() {} }),
      }),
    ),
  )
  assert.match(html, /Dados Gerais/)
  assert.match(html, /Próximas sessões/)
  assert.match(html, /Projetos/)
  assert.match(html, /Acompanhamentos/)
  assert.match(html, /Pagamentos/)
  assert.match(html, /Nenhum acompanhamento cadastrado para este cliente\./)
  assert.match(html, /Use o botão de adicionar deste bloco para iniciar\./)
  assert.match(html, /Editar dados/)
  assert.match(html, /Excluir cliente/)
})

test("client detail view renders the client's data and uses the provided references link", () => {
  const html = render(ClientDetailView, {
    client: { id: "42", name: "Marina Alves", phone: "(11) 00000-1003" },
    token: "token-test",
    fields: [["name", "Nome completo"], ["phone", "Telefone / WhatsApp"]],
    statusText: "Cliente",
    folderHref: "https://referencias.example/marina",
    sections: { Projetos: "Flor de lótus" },
    editable: true,
  })
  assert.match(html, /Marina Alves/)
  assert.match(html, /\(11\) 00000-1003/)
  assert.match(html, /href="https:\/\/referencias\.example\/marina" target="_blank" rel="noopener noreferrer"/)
  assert.match(html, /Abrir conversa/)
  assert.match(html, /Flor de lótus/)
})

test("the extracted project editor renders the first step with its current data", () => {
  const form = { id: "", name: "Flor de lótus", clientId: "42" }
  const html = render(StudioEditorDialog, {
    editor: "Projetos",
    form,
    fields: fields.Projetos,
    fieldErrors: {},
    editorSteps: getFormSteps("Projetos", form),
    stepIndex: 0,
    list: () => [{ id: "42", name: "Marina Alves" }],
  })
  assert.match(html, /Cadastrar Projetos/)
  assert.match(html, /value="Flor de lótus"/)
  assert.match(html, /Marina Alves/)
  assert.match(html, /Continuar/)
})

test("missing API configuration never restores a demonstrative login", () => {
  const missing = render(MemoryRouter, { initialEntries: ["/nao-existe"] }, createElement(App))
  assert.doesNotMatch(missing, /Demo Kawz|demo@kawztattoo/)
  if (missing.includes("Serviço indisponível")) assert.match(missing, /carregar o sistema/)
})
