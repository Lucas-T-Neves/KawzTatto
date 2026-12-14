import { ListaRegistros } from "@/widgets/lista-registros/index.js"
import useProjetosViewModel from "../viewmodel/useProjetosViewModel.js"
import styles from "./ProjetosView.module.css"

export default function ProjetosView({ dados, renderRows }) {
  const lista = useProjetosViewModel(dados)
  return (
    <ListaRegistros
      {...lista}
      page="Projetos"
      activeApiViewModel={dados}
      placeholder="Nome do projeto"
      classePesquisa={styles.pesquisa}
      renderRows={renderRows}
    />
  )
}
