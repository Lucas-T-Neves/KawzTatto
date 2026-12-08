import { useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Plus } from "lucide-react"
import { cssClass } from "../../../styles/classes.js"
import { Button, Modal } from "../../../ui/index.jsx"
import { projectImageAccept } from "../model/ImageRepository.js"
import useProjectImageViewModel from "../viewmodel/useProjectImageViewModel.js"

export default function ProjectReferences({ projectId, projectName, token }) {
  const input = useRef(null)
  const [lightbox, setLightbox] = useState(null)
  const { images, selected, select, loading, uploading, loadError, uploadError, clearUploadError, retry, upload } =
    useProjectImageViewModel(projectId, token)
  const chooseFile = () => input.current?.click()
  const handleFile = (event) => {
    const file = event.currentTarget.files[0]
    event.currentTarget.value = ""
    upload(file)
  }
  const label = selected?.nome || `Referência de ${projectName}`
  const canUpload = !loading && !uploading && !loadError
  const error = loadError || uploadError

  return (
    <div className={cssClass("order-2 md:order-1 min-h-0 w-full rounded-xl border border-[#F0DCC9]/20 bg-[#1F1E1B]/80 p-3 md:border-0 md:bg-transparent md:p-0")}>
      <input
        ref={input}
        type="file"
        accept={projectImageAccept}
        className={cssClass("hidden")}
        onChange={handleFile}
        disabled={!canUpload}
      />
      <div className={cssClass("w-full max-w-[220px] mx-auto aspect-[4/5] rounded-xl overflow-hidden md:max-w-none md:aspect-auto md:h-[clamp(280px,42vh,390px)]")}>
        {selected ? (
          <button
            type="button"
            aria-label="Ampliar imagem"
            onClick={() => setLightbox(selected)}
            className={cssClass("block w-full h-full bg-[#262522] cursor-zoom-in")}
          >
            <img src={selected.url} alt={label} className={cssClass("w-full h-full object-contain")} />
          </button>
        ) : (
          <button
            type="button"
            onClick={chooseFile}
            disabled={!canUpload}
            className={cssClass("w-full h-full flex flex-col items-center justify-center gap-2 border border-dashed border-[#F0DCC9]/25 bg-white/[0.03] enabled:hover:bg-white/[0.06] text-[#F0DCC9]/70")}
          >
            {canUpload && <Plus className={cssClass("h-6 w-6")} />}
            <span aria-live="polite">{loading ? "Carregando referências…" :
              uploading ? "Enviando imagem…" : loadError ? "Referências indisponíveis" :
              "Adicionar referência"}</span>
          </button>
        )}
      </div>
      {images.length > 1 && (
        <div className={cssClass("flex flex-wrap gap-2 mt-2")} role="group" aria-label="Referências do projeto">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              aria-label={`Referência ${index + 1}${image.nome ? `: ${image.nome}` : ""}`}
              aria-pressed={image.id === selected?.id}
              onClick={() => select(image.id)}
              className={cssClass("h-10 w-10 overflow-hidden rounded border border-transparent aria-pressed:border-[#F0DCC9]")}
            >
              <img src={image.url} alt="" loading="lazy" className={cssClass("w-full h-full object-cover")} />
            </button>
          ))}
        </div>
      )}
      {selected && (
        <Button type="button" variant="subtle" onClick={chooseFile} disabled={!canUpload}>
          <span aria-live="polite">{uploading ? "Enviando imagem…" : "Adicionar referência"}</span>
        </Button>
      )}
      {error && createPortal(
        <div className={cssClass("feedback-toast")}>
          <div className={cssClass("feedback gap-3")}>
            <div role="alert">
              <strong>{loadError ? "Não foi possível carregar as referências" : "Não foi possível enviar a imagem"}</strong>
              <p>{error}</p>
            </div>
            <Button variant="subtle" onClick={loadError ? retry : clearUploadError}>
              {loadError ? "Tentar novamente" : "Fechar"}
            </Button>
          </div>
        </div>,
        document.body,
      )}
      <Modal
        isOpen={!!lightbox}
        onClose={() => setLightbox(null)}
        title={lightbox?.nome || "Imagem de referência"}
        size="large"
      >
        {lightbox && (
          <img
            src={lightbox.url}
            alt={lightbox.nome || `Referência de ${projectName}`}
            className={cssClass("max-h-[75vh] w-full object-contain")}
          />
        )}
      </Modal>
    </div>
  )
}
