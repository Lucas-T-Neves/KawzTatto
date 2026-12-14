import { useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react"
import { classesDoModulo } from "@/shared/styles/classes.js"
import estilosLocais from "./ReferenciasProjetoView.module.css"
import { Botao } from "@/shared/ui/controles/index.jsx"
import { formatosImagemProjeto, orientacaoImagemProjeto } from "@/entities/projeto/index.js"
import useImagemProjetoViewModel from "../viewmodel/useImagemProjetoViewModel.js"

const { cssClass } = classesDoModulo(estilosLocais)

export default function ReferenciasProjetoView({ projectId, projectName, token }) {
  const input = useRef(null)
  const lightbox = useRef(null)
  const [slide, setSlide] = useState(null)
  const { images, selected, select, loading, uploading, loadError, uploadError, clearUploadError, retry, upload } =
    useImagemProjetoViewModel(projectId, token)
  const chooseFile = () => input.current?.click()
  const handleFile = (event) => {
    const file = event.currentTarget.files[0]
    event.currentTarget.value = ""
    upload(file)
  }
  const label = selected?.nome || `Referência de ${projectName}`
  const canUpload = !loading && !uploading && !loadError
  const error = loadError || uploadError
  const currentIndex = images.findIndex(({ id }) => id === selected?.id)
  const previous = images[currentIndex - 1]
  const next = images[currentIndex + 1]
  const goTo = (image, direction) => {
    if (!image) return
    setSlide({ id: image.id, direction })
    select(image.id)
  }
  const handleLightboxKey = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      goTo(previous, "previous")
    }
    if (event.key === "ArrowRight") {
      event.preventDefault()
      goTo(next, "next")
    }
  }
  const arrows = (
    <>
      <button
        type="button"
        className={cssClass("project-reference-arrow")}
        data-side="previous"
        aria-label="Imagem anterior"
        aria-disabled={!previous}
        onClick={() => goTo(previous, "previous")}
      >
        <ChevronLeft className={cssClass("control-icon")} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={cssClass("project-reference-arrow")}
        data-side="next"
        aria-label="Próxima imagem"
        aria-disabled={!next}
        onClick={() => goTo(next, "next")}
      >
        <ChevronRight className={cssClass("control-icon")} aria-hidden="true" />
      </button>
    </>
  )
  const position = `Imagem ${currentIndex + 1} de ${images.length}`

  return (
    <div className={cssClass("order-2 md:order-1 min-h-0 w-full rounded-xl border border-[#F0DCC9]/20 bg-[#1F1E1B]/80 p-3 md:border-0 md:bg-transparent md:p-0")}>
      <input
        ref={input}
        type="file"
        accept={formatosImagemProjeto}
        className={cssClass("hidden")}
        onChange={handleFile}
        disabled={!canUpload}
      />
      <div
        className={cssClass("project-reference-preview w-full max-w-[240px] mx-auto aspect-[4/5] rounded-xl overflow-hidden md:max-w-none md:aspect-auto md:h-[clamp(270px,44vh,370px)] min-[1025px]:max-h-full")}
        role={selected ? "group" : undefined}
        aria-label={selected ? "Imagens de referência" : undefined}
      >
        {previous && <img className={cssClass("project-reference-peek")} data-side="previous" src={previous.url} alt="" aria-hidden="true" />}
        {next && <img className={cssClass("project-reference-peek")} data-side="next" src={next.url} alt="" aria-hidden="true" />}
        {selected ? (
          <button
            type="button"
            aria-label="Ampliar imagem"
            onClick={() => lightbox.current?.showModal()}
            className={cssClass("project-reference-main")}
          >
            <img
              key={selected.id}
              src={selected.url}
              alt={label}
              className={cssClass("project-reference-slide")}
              data-direction={slide?.id === selected.id ? slide.direction : undefined}
            />
          </button>
        ) : (
          <button
            type="button"
            onClick={chooseFile}
            disabled={!canUpload}
            className={cssClass("w-full h-full flex flex-col items-center justify-center gap-2 bg-white/[0.03] enabled:hover:bg-white/[0.06] text-[#F0DCC9]/70")}
          >
            {canUpload && <Plus className={cssClass("h-6 w-6")} aria-hidden="true" />}
            <span aria-live="polite">{loading ? "Carregando referências…" :
              uploading ? "Enviando imagem…" : loadError ? "Referências indisponíveis" :
              "Adicionar referência"}</span>
            {canUpload && <span className={cssClass("project-reference-formats")}>{orientacaoImagemProjeto}</span>}
          </button>
        )}
        {selected && (
          <button type="button" className={cssClass("project-reference-action")} onClick={chooseFile} disabled={!canUpload}>
            <span aria-live="polite">{uploading ? "Enviando imagem…" : "Adicionar imagem"}</span>
          </button>
        )}
        {selected && (
          <>
            {arrows}
            <span className={cssClass("project-reference-position")} role="status">
              <span className={cssClass("sr-only")}>{position}</span>
              <span aria-hidden="true">{currentIndex + 1} / {images.length}</span>
            </span>
          </>
        )}
      </div>
      {error && createPortal(
        <div className={cssClass("feedback-toast")}>
          <div className={cssClass("feedback gap-3")}>
            <div role="alert">
              <strong>{loadError ? "Não foi possível carregar as referências" : "Não foi possível enviar a imagem"}</strong>
              <p>{error}</p>
            </div>
            <Botao variant="subtle" onClick={loadError ? retry : clearUploadError}>
              {loadError ? "Tentar novamente" : "Fechar"}
            </Botao>
          </div>
        </div>,
        document.body,
      )}
      <dialog
        ref={lightbox}
        className={cssClass("project-reference-lightbox")}
        aria-label="Imagem de referência ampliada"
        onKeyDown={handleLightboxKey}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <button
          type="button"
          className={cssClass("project-reference-lightbox-close")}
          aria-label="Fechar imagem ampliada"
          onClick={() => lightbox.current?.close()}
        >
          <X className={cssClass("control-icon")} aria-hidden="true" />
        </button>
        <div className={cssClass("project-reference-lightbox-frame")}>
          {selected && (
            <img src={selected.url} alt={label} className={cssClass("project-reference-lightbox-image")} />
          )}
          {images.length > 1 && arrows}
        </div>
        <span className={cssClass("sr-only")} role="status">{selected && position}</span>
      </dialog>
    </div>
  )
}
