import { useState } from "react"

export default function useCadastroProjetoViewModel(gravarProjeto) {
  const [arquivoImagemProjeto, definirArquivoImagemProjeto] = useState(null)

  async function salvarProjeto(formulario) {
    const { project: projeto, imageError: erroImagem } = await gravarProjeto(formulario, arquivoImagemProjeto)
    definirArquivoImagemProjeto(null)
    const mensagem = arquivoImagemProjeto
      ? "Projeto e imagem salvos com sucesso."
      : "Projeto salvo com sucesso."
    return { id: projeto.id, aviso: erroImagem ? "" : mensagem, erroImagem }
  }

  return { arquivoImagemProjeto, definirArquivoImagemProjeto, salvarProjeto }
}
