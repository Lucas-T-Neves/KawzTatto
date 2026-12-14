import { ListaRegistros } from "@/widgets/lista-registros/index.js"
import useClientesViewModel from "../viewmodel/useClientesViewModel.js"
import styles from "./ClientesView.module.css"

export default function ClientesView({ dados, renderRows, clientStatus }) {
  const lista = useClientesViewModel(dados, (cliente) =>
    clientStatus(cliente.id),
  )
  return (
    <ListaRegistros
      {...lista}
      page="Clientes"
      activeApiViewModel={dados}
      placeholder="Nome, contato ou status"
      classePesquisa={styles.pesquisa}
      renderRows={renderRows}
    />
  )
}
