import { caminhos } from "@/shared/config/caminhos.js"

export function operacoesCadastro({
  dadosClientes, dadosProjetos, dadosAgenda, dadosOrcamentos, dadosFinanceiros,
  dadosAcompanhamentos, dadosContratos, salvarProjeto, setNotice, routerNavigate,
  setFocus, page, navigate,
}) {
  function operacao(dados, salvar) {
    return { saving: dados.saving, error: dados.error, salvar }
  }

  function gravarComAviso(dados, aviso) {
    return operacao(dados, async (formulario) => {
      await dados.save(formulario)
      setNotice(aviso)
    })
  }

  function abrirFicha(tipo, id, aviso, erroImagem) {
    setNotice(aviso)
    routerNavigate(`${caminhos[tipo]}/${encodeURIComponent(id)}`, {
      state: { notice: aviso, imageUploadError: erroImagem },
    })
  }

  return {
    Clientes: operacao(dadosClientes, async (formulario) => {
      const cliente = await dadosClientes.save(formulario)
      abrirFicha("Clientes", cliente.id, "Cliente salvo com sucesso.")
    }),
    Projetos: operacao(dadosProjetos, async (formulario) => {
      const { id, aviso, erroImagem } = await salvarProjeto(formulario)
      abrirFicha("Projetos", id, aviso, erroImagem)
    }),
    Agenda: operacao(dadosAgenda, async (formulario) => {
      const atividade = await dadosAgenda.save(formulario)
      if (atividade.date) setFocus(atividade.date)
      setNotice(formulario.id ? "Atividade atualizada na agenda." : "Atividade cadastrada na agenda.")
      if (page !== "Agenda") navigate("Agenda")
    }),
    Orçamentos: gravarComAviso(dadosOrcamentos, "Orçamento salvo com sucesso."),
    Financeiro: gravarComAviso(dadosFinanceiros, "Movimentação salva com sucesso."),
    Acompanhamentos: gravarComAviso(dadosAcompanhamentos, "Acompanhamento salvo com sucesso."),
    Contratos: gravarComAviso(dadosContratos, "Contrato salvo com sucesso."),
  }
}
