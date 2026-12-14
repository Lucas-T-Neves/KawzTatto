const campos = [
  ["name", "Identificação do documento"],
  ["projectId", "Projeto", "Projetos"],
  ["changes", "Alterações da arte sem custo", "number"],
  ["delay", "Tolerância de atraso"],
  ["deadline", "Prazo de desenvolvimento"],
  ["anamnesis", "Anamnese", "textarea"],
  ["exclusive", "Exclusividade", "textarea"],
  ["image", "Uso de imagem", "textarea"],
  ["notes", "Condições adicionais", "textarea"],
]

const etapas = [
  { id: "vinculo", title: "Vínculo", fields: ["projectId", "name"] },
  {
    id: "regras",
    title: "Regras",
    fields: ["changes", "delay", "deadline"],
  },
  {
    id: "clausulas",
    title: "Cláusulas",
    fields: ["anamnesis", "exclusive", "image", "notes"],
  },
]

const validacoes = {
  vinculo: (form) => ({
    ...(form.projectId
      ? {}
      : { projectId: "Selecione o projeto do contrato." }),
  }),
}

export default { campos, etapas, validacoes }
