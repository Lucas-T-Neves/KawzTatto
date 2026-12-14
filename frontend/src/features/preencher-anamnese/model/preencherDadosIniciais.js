export function preencherDadosIniciais(client, session, professional) {
  return {
    nome: client?.nome || null,
    telefone: client?.telefone || null,
    cpf: client?.cpf || null,
    procedimento: {
      data: session.dataHorario?.slice(0, 10) || null,
      profissional: professional || null,
    },
  }
}
