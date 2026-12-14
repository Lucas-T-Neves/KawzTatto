export function filtrarProjetos(registros, pesquisa, filtro) {
  const termo = pesquisa.toLowerCase()
  return registros.filter((projeto) => {
    const status = projeto.status
    const texto = projeto.name || ""
    return (
      texto.toLowerCase().includes(termo) &&
      (filtro === "Todos" || status === filtro)
    )
  })
}
