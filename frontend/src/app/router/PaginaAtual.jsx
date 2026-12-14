import {
  status,
  statusLabel,
  projectStatusLabel,
  normalizeUrl,
} from "../model/apresentacaoRegistros.js"
import { hoje, formatarData } from "@/shared/lib/formatacao.js"
import { apiMode } from "@/shared/api/clienteHttp.js"
import { Link } from "react-router-dom"
import { Botao } from "@/shared/ui/controles/index.jsx"
import Painel from "@/shared/ui/painel/Painel.jsx"
import { AgendaView } from "@/pages/agenda/index.js"
import { DetalhesProjetoView } from "@/pages/detalhes-projeto/index.js"
import { FinanceiroView } from "@/pages/financeiro/index.js"
import { DetalhesClienteView } from "@/pages/detalhes-cliente/index.js"
import { InicioView } from "@/pages/inicio/index.js"
import { ClientesView } from "@/pages/clientes/index.js"
import { ProjetosView } from "@/pages/projetos/index.js"
import { caminhos } from "@/shared/config/caminhos.js"
import { fields, statusProjetos } from "@/features/editar-registro/index.js"

function EstadoProjeto({ dados }) {
  if (dados.detailState === "notFound") {
    return (
      <Painel title="Registro não encontrado">
        <p>Projeto não encontrado.</p>
        <Botao as={Link} to={caminhos.Projetos} variant="neutral">
          Voltar para projetos
        </Botao>
      </Painel>
    )
  }
  if (dados.detailState === "error") {
    return (
      <Painel title="Falha ao carregar projeto">
        <p role="alert">{dados.loadError}</p>
        <Botao variant="neutral" onClick={dados.reload}>
          Tentar novamente
        </Botao>
      </Painel>
    )
  }
  return (
    <Painel title="Dados do projeto">
      <p role="status">Carregando projeto…</p>
    </Painel>
  )
}

export default function PaginaAtual({ page, profile, area, rows }) {
  const {
    selected,
    dadosClientes,
    dadosProjetos,
    dadosAgenda,
    dadosFinanceiros,
    dadosAcompanhamentos,
    period,
    focus,
    setFocus,
    setNotice,
    setDetail,
    list,
    find,
    open,
    clientStatus,
    related,
    context,
    clientContext,
    excluirCliente,
    excluirProjeto,
  } = area

  function adicionar(tipo, valores) {
    open(tipo, undefined, valores)
  }

  switch (page) {
    case "Clientes":
      if (!clientContext) {
        return (
          <ClientesView
            dados={dadosClientes}
            clientStatus={clientStatus}
            renderRows={rows}
          />
        )
      }
      return (
        <DetalhesClienteView
          key={clientContext.id}
          client={clientContext}
          token={profile.token}
          fields={fields.Clientes}
          statusText={statusLabel(status(clientContext))}
          folderHref={normalizeUrl(
            clientContext.folder || clientContext.linkPasta,
          )}
          editable={Boolean(context)}
          saving={dadosClientes.saving}
          onEdit={(section) => open("Clientes", context, {}, { section })}
          onDelete={excluirCliente}
          onAdd={adicionar}
          onFeedback={setNotice}
          renderSection={(tipo) => rows(related(tipo, clientContext), tipo)}
        />
      )
    case "Projetos":
      if (!selected)
        return <ProjetosView dados={dadosProjetos} renderRows={rows} />
      if (!context) return <EstadoProjeto dados={dadosProjetos} />
      return (
        <DetalhesProjetoView
          key={context.id}
          project={context}
          token={profile.token}
          professional={profile.name}
          fields={fields.Projetos}
          statusText={projectStatusLabel(status(context))}
          clientName={find("Clientes", context.clientId)?.name}
          folderHref={normalizeUrl(context.folder)}
          saving={dadosProjetos.saving}
          onEdit={(section) => open("Projetos", context, {}, { section })}
          onDelete={excluirProjeto}
          onAdd={adicionar}
          onFeedback={setNotice}
          renderSection={(tipo) => rows(related(tipo, context), tipo)}
        />
      )
    case "Agenda":
      return (
        <AgendaView
          available={apiMode}
          agenda={dadosAgenda}
          focus={focus}
          setFocus={setFocus}
          statusProjetos={statusProjetos}
          getProjectStatus={(id) => find("Projetos", id)?.status || ""}
          onCreate={adicionar}
          onInspect={(entry) => setDetail({ ...entry, collection: "Agenda" })}
        />
      )
    case "Financeiro":
      return (
        <FinanceiroView
          period={period}
          transactions={list("Financeiro")}
          clients={list("Clientes")}
          projects={list("Projetos")}
          onInspect={(entry) =>
            setDetail({ ...entry, collection: "Financeiro" })
          }
          unavailable={dadosFinanceiros.listState !== "success"}
        />
      )
    case "Início":
      return (
        <InicioView
          token={profile.token}
          agenda={dadosAgenda}
          projects={dadosProjetos}
          followUps={dadosAcompanhamentos}
          transactions={list("Financeiro")}
          today={hoje()}
          formatDate={formatarData}
          renderAppointments={(entries) => rows(entries, "Agenda")}
          onInspect={setDetail}
        />
      )
    default:
      return (
        <Painel title={page}>
          <p role="status">Este conteúdo ainda não está disponível.</p>
        </Painel>
      )
  }
}
