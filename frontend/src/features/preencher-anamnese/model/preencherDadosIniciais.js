function nomeProfissional(value) {
  const nome = value?.trim() || ""
  return nome.toLowerCase() === "string" ? "" : nome
}

export function preencherDadosIniciais(client, session, professional) {
  return {
    nome: client?.nome || null,
    telefone: client?.telefone || null,
    cpf: client?.cpf || null,
    procedimento: {
      observacoes: session.observacoesSessao || "",
      data: session.dataHorario?.slice(0, 10) || null,
      profissional: nomeProfissional(professional),
    },
  }
}
