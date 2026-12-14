// ClienteResponse and ClienteInput from ApiModels.java; local-only fields are never sent.
export const converterClienteDaApi = (item) => ({
  id: String(item.id), name: item.nome, phone: item.telefone || "",
  instagram: item.instagram || "", channel: item.canalAquisicao || "",
  folder: item.linkPasta || "",
  ...(item.linkConversa ? { linkConversa: item.linkConversa } : {}),
  music: item.musicaFavorita || "", food: item.comidaFavorita || "",
  style: item.estiloTatuagemFavorita || "",
  habits: item.habitos || "",
  notes: item.observacoesGerais || "",
  status: item.status, created: item.dataCriacao, source: "api",
})

export function converterClienteParaApi(form) {
  if (!form.name?.trim()) throw new Error("Informe o nome do cliente.")
  return {
    nome: form.name.trim(), telefone: form.phone?.trim() || null,
    instagram: form.instagram?.trim() || null, canalAquisicao: form.channel?.trim() || null,
    linkPasta: form.folder?.trim() || null,
    ...(form.id && form.linkConversa ? { linkConversa: form.linkConversa } : {}),
    musicaFavorita: form.music?.trim() || null,
    comidaFavorita: form.food?.trim() || null,
    estiloTatuagemFavorita: form.style?.trim() || null,
    habitos: form.habits?.trim() || null,
    observacoesGerais: form.notes?.trim() || null,
    status: form.status?.trim() || "Interessado",
  }
}
