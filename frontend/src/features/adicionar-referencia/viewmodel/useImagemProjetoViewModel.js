import { useEffect, useState } from "react"
import { repositorioImagem, validarImagemProjeto } from "@/entities/projeto/index.js"

export default function useImagemProjetoViewModel(projectId, token) {
  const [images, setImages] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [uploadError, setUploadError] = useState("")
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    repositorioImagem.list(projectId, token, signal)
      .then((savedImages) => {
        if (!signal.aborted) setImages(savedImages)
      })
      .catch((failure) => {
        if (!signal.aborted) setLoadError(failure.message)
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [projectId, token, loadAttempt])

  const retry = () => {
    setLoading(true)
    setLoadError("")
    setLoadAttempt((attempt) => attempt + 1)
  }

  const upload = async (file) => {
    if (!file || loading || uploading || loadError) return
    const validationError = validarImagemProjeto(file)
    if (validationError) {
      setUploadError(validationError)
      return
    }
    setUploading(true)
    setUploadError("")
    try {
      const image = await repositorioImagem.upload(projectId, file, token)
      setImages((previous) => [image, ...previous])
      setSelectedId(image.id)
    } catch (failure) {
      setUploadError(failure.status === 413
        ? "A imagem excede o limite de envio do servidor. Tente um arquivo menor."
        : failure.message)
    } finally {
      setUploading(false)
    }
  }

  return {
    images,
    selected: images.find(({ id }) => id === selectedId) ?? images[0],
    select: setSelectedId,
    loading,
    uploading,
    loadError,
    uploadError,
    clearUploadError: () => setUploadError(""),
    retry,
    upload,
  }
}
