import { useEffect, useState } from "react"
import { classesDoModulo } from "@/shared/styles/classes.js"
import estilosLocais from "./CampoImagemProjeto.module.css"
import { Botao, CampoTexto } from "@/shared/ui/controles/index.jsx"
import { ImagePlus } from "lucide-react"
import { formatosImagemProjeto, orientacaoImagemProjeto, validarImagemProjeto } from "../repository/RepositorioImagem.js"

const { cssClass } = classesDoModulo(estilosLocais)

export default function CampoImagemProjeto({ file, onSelect, disabled }) {
  const [preview, setPreview] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (!file) {
      setPreview("")
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const selectFile = (event) => {
    const selectedFile = event.currentTarget.files[0]
    event.currentTarget.value = ""
    if (!selectedFile) return
    const validationError = validarImagemProjeto(selectedFile)
    setError(validationError)
    if (!validationError) onSelect(selectedFile)
  }

  return (
    <div className={cssClass("project-image-field")}>
      <CampoTexto
        label="Imagem de referência"
        type="file"
        accept={formatosImagemProjeto}
        disabled={disabled}
        onInput={selectFile}
        description={`Opcional. ${orientacaoImagemProjeto}`}
        prefix={<ImagePlus className={cssClass("control-icon")} />}
      />
      {error && <p className={cssClass("field-error")} role="alert">{error}</p>}
      {file && (
        <figure className={cssClass("project-image-preview")}>
          {preview && <img src={preview} alt={`Referência: ${file.name}`} />}
          <figcaption>
            <span>{file.name}</span>
            <Botao
              variant="subtle"
              disabled={disabled}
              onClick={() => {
                setError("")
                onSelect(null)
              }}
            >
              Remover seleção
            </Botao>
          </figcaption>
        </figure>
      )}
    </div>
  )
}
