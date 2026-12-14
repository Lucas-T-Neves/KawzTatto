export function filtrarClientes(registros, pesquisa, filtro, getStatus) {
  const termo = pesquisa.toLowerCase()
  return registros.filter((cliente) => {
    const status = getStatus(cliente)
    const texto = [
      cliente.name,
      cliente.phone,
      cliente.email,
      cliente.instagram,
      status,
    ].join(" ")
    return (
      texto.toLowerCase().includes(termo) &&
      (filtro === "Todos" || status === filtro)
    )
  })
}
