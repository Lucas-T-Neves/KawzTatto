import { useEffect, useState } from "react"
import { cssClass } from "../../../styles/classes.js"
import { Button, InputField } from "../../../ui/index.jsx"
import { ImagePlus } from "lucide-react"
import { projectImageAccept, validateProjectImage } from "../model/ImageRepository.js"

export default function ProjectImageField({ file, onSelect, disabled }) {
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
    const validationError = validateProjectImage(selectedFile)
    setError(validationError)
    if (!validationError) onSelect(selectedFile)
  }

  return (
    <div className={cssClass("project-image-field")}>
      <InputField
        label="Imagem de referência"
        type="file"
        accept={projectImageAccept}
        disabled={disabled}
        onInput={selectFile}
        description="Opcional. JPG, PNG, WebP ou GIF de até 10 MB."
        prefix={<ImagePlus className={cssClass("control-icon")} />}
      />
      {error && <p className={cssClass("field-error")} role="alert">{error}</p>}
      {file && (
        <figure className={cssClass("project-image-preview")}>
          {preview && <img src={preview} alt={`Referência: ${file.name}`} />}
          <figcaption>
            <span>{file.name}</span>
            <Button
              variant="subtle"
              disabled={disabled}
              onClick={() => {
                setError("")
                onSelect(null)
              }}
            >
              Remover seleção
            </Button>
          </figcaption>
        </figure>
      )}
    </div>
  )
}
