import { operacoesCadastro } from "../model/operacoesCadastro.js"
import { registrosRelacionados } from "../model/registrosRelacionados.js"
import { useCadastroProjetoViewModel } from "@/features/criar-projeto/index.js"
import { hoje } from "@/shared/lib/formatacao.js"
import { apiMode } from "@/shared/api/clienteHttp.js"
import { useDadosClientesViewModel } from "@/entities/cliente/index.js"
import { useDadosProjetosViewModel } from "@/entities/projeto/index.js"
import { useDadosAgendaViewModel } from "@/entities/sessao/index.js"
import { useOrcamentosViewModel } from "@/entities/orcamento/index.js"
import { useDadosFinanceiroViewModel } from "@/entities/financeiro/index.js"
import { useAcompanhamentosViewModel } from "@/entities/acompanhamento/index.js"
import { useContratosViewModel } from "@/entities/contrato/index.js"
import { useEffect, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { useEditorRegistroViewModel } from "@/features/editar-registro/index.js"
import { caminhos } from "@/shared/config/caminhos.js"

export default function useAreaAutenticadaViewModel({ profile, page }) {
  const routerNavigate = useNavigate()
  const routeLocation = useLocation()
  const { id: selected = "" } = useParams()
  const apiClientPage = page === "Clientes"
  const apiProjectPage = page === "Projetos"
  const dadosClientes = useDadosClientesViewModel(profile.token, true, apiClientPage ? selected : "")
  const dadosProjetos = useDadosProjetosViewModel(profile.token, profile, true, apiProjectPage ? selected : "")
  const dadosAgenda = useDadosAgendaViewModel(profile, apiMode)
  const dadosOrcamentos = useOrcamentosViewModel(profile.token, true, "")
  const dadosFinanceiros = useDadosFinanceiroViewModel(profile.token, true)
  const dadosAcompanhamentos = useAcompanhamentosViewModel(profile.token, true)
  const contractProject = apiProjectPage ? selected : ""
  const contractClient = apiProjectPage ? dadosProjetos.project?.clientId : ""
  const [period, setPeriod] = useState(hoje().slice(0, 7))
  const [focus, setFocus] = useState(hoje())
  const [editor, setEditor] = useState("")
  const dadosContratos = useContratosViewModel(profile.token, contractProject, contractClient, editor === "Contratos")
  const { arquivoImagemProjeto, definirArquivoImagemProjeto, salvarProjeto } = useCadastroProjetoViewModel(dadosProjetos.save)
  const [notice, setNotice] = useState(routeLocation.state?.notice || "")
  const [dismissedImageNotice, setDismissedImageNotice] = useState(null)
  const imageUploadError = dismissedImageNotice !== routeLocation.key
    ? routeLocation.state?.imageUploadError
    : ""
  const [detail, setDetail] = useState(null)
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(""), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])
  const list = (key) => {
    if (key === "Clientes") return dadosClientes.clients
    if (key === "Projetos") return dadosProjetos.projects
    if (key === "Agenda") return dadosAgenda.activities
    if (key === "Orçamentos") return dadosOrcamentos.budgets
    if (key === "Financeiro") return dadosFinanceiros.entries
    if (key === "Acompanhamentos") return dadosAcompanhamentos.entries
    if (key === "Contratos") return dadosContratos.entries
    return []
  }
  const find = (key, id) => list(key).find((item) => item.id === id)
  const navigate = (next, id = "") => {
    routerNavigate(`${caminhos[next]}${id ? `/${encodeURIComponent(id)}` : ""}`)
    setDetail(null)
  }
  const operacoes = operacoesCadastro({
    dadosClientes, dadosProjetos, dadosAgenda, dadosOrcamentos, dadosFinanceiros,
    dadosAcompanhamentos, dadosContratos, salvarProjeto, setNotice, routerNavigate,
    setFocus, page, navigate,
  })
  const cadastro = useEditorRegistroViewModel({
    editor, setEditor, operacoes, apiClientPage, find,
    limparImagem: () => definirArquivoImagemProjeto(null),
  })
  const open = (key, ...args) => {
    if (key === "Agenda" && !apiMode) {
      setNotice("Não foi possível cadastrar na agenda no momento.")
      return
    }
    if (!Object.hasOwn(operacoes, key)) return
    setDetail(null)
    cadastro.abrir(key, ...args)
  }
  const clientStatus = (id) =>
    (dadosClientes.client?.id === id ? dadosClientes.client.status : find("Clientes", id)?.status) || ""
  const related = registrosRelacionados(page, list, find, hoje())
  const context =
    apiClientPage && dadosClientes.detailState === "success" && dadosClientes.client?.id === selected
      ? dadosClientes.client
      : apiProjectPage && dadosProjetos.detailState === "success" && dadosProjetos.project?.id === selected
        ? dadosProjetos.project
        : null
  const clientContext =
    page === "Clientes"
      ? context ?? (selected ? { id: selected, name: "Cliente" } : null)
      : null
  const effectiveContext = page === "Clientes" ? clientContext : context
  const excluirCliente = async () => {
    if (!context || !window.confirm(`Excluir ${context.name}?`)) return
    try {
      await dadosClientes.remove(context.id)
      routerNavigate(caminhos.Clientes, { state: { notice: "Cliente excluído com sucesso." } })
    } catch (failure) {
      setNotice(failure.message)
    }
  }
  const excluirProjeto = async () => {
    if (!context || !window.confirm(`Excluir ${context.name}?`)) return
    try {
      await dadosProjetos.remove(context.id)
      routerNavigate(caminhos.Projetos, { state: { notice: "Projeto excluído com sucesso." } })
    } catch (failure) {
      setNotice(failure.message)
    }
  }
  return {
    routeLocation,
    selected,
    dadosClientes,
    dadosProjetos,
    dadosAgenda,
    dadosFinanceiros,
    dadosAcompanhamentos,
    period,
    setPeriod,
    focus,
    setFocus,
    propriedadesEditor: cadastro.propriedades,
    arquivoImagemProjeto,
    definirArquivoImagemProjeto,
    notice,
    setNotice,
    setDismissedImageNotice,
    imageUploadError,
    detail,
    setDetail,
    list,
    find,
    navigate,
    open,
    clientStatus,
    related,
    context,
    clientContext,
    effectiveContext,
    excluirCliente,
    excluirProjeto,
  }
}
