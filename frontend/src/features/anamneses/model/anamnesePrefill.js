export function anamnesePrefill(client, session, professional) {
  return {
    nome: client?.nome || null,
    telefone: client?.telefone || null,
    cpf: client?.cpf || null,
    procedimento: {
      local: session.local,
      observacoes: session.observacoesSessao,
      data: session.dataHorario?.slice(0, 10) || null,
      profissional: professional || null,
    },
  }
}
