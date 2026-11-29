import { useRef } from "react"
import { Download, ImagePlus, Trash2 } from "lucide-react"
import { cssClass } from "../../../styles/classes.js"
import { Button } from "../../../ui/index.jsx"
import useProjectReferencesViewModel from "../viewmodel/useProjectReferencesViewModel.js"

export default function ProjectReferencesPanel({ token, projectId, repository }) {
  const vm = useProjectReferencesViewModel(token, projectId, repository)
  const input = useRef(null)
  const report = vm.uploadReport

  const onSelect = (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ""
    if (files.length) vm.upload(files)
  }

  return (
    <section className={cssClass("panel project-references")} aria-label="Referências do projeto">
      <div className={cssClass("section-head")}>
        <div role="heading" aria-level={2} className={cssClass("text-heading")}>
          Referências
        </div>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={onSelect}
        />
        <Button
          size="small"
          variant="neutral"
          disabled={vm.uploading}
          iconStart={<ImagePlus className={cssClass("control-icon")} />}
          onClick={() => input.current?.click()}
        >
          {vm.uploading ? "Enviando..." : "Adicionar imagens"}
        </Button>
      </div>

      {vm.uploading && <p role="status">Enviando imagens, aguarde...</p>}
      {vm.uploadError && <p role="alert" className={cssClass("field-error")}>{vm.uploadError}</p>}
      {report && (
        <div role="status" className={cssClass("reference-report")}>
          {report.sent.length > 0 && (
            <p>
              {report.sent.length === 1 ? "1 imagem enviada" : `${report.sent.length} imagens enviadas`} com sucesso.
            </p>
          )}
          {report.failed.length > 0 && (
            <>
              <p className={cssClass("field-error")}>
                {report.failed.length === 1 ? "1 arquivo não foi enviado:" : `${report.failed.length} arquivos não foram enviados:`}
              </p>
              <ul>
                {report.failed.map((item, index) => (
                  <li key={`${item.name}-${index}`}>
                    <strong>{item.name}</strong> — {item.reason}
                  </li>
                ))}
              </ul>
            </>
          )}
          <Button size="small" variant="neutral" onClick={vm.dismissReport}>Fechar aviso</Button>
        </div>
      )}

      {vm.listState === "loading" && <p role="status">Carregando referências...</p>}
      {vm.listState === "error" && (
        <div role="alert">
          <p className={cssClass("field-error")}>{vm.loadError || "Não foi possível carregar as referências."}</p>
          <Button size="small" variant="neutral" onClick={vm.reload}>Tentar novamente</Button>
        </div>
      )}
      {vm.listState === "success" && vm.items.length === 0 && (
        <p role="status">Nenhuma imagem de referência ainda. Use “Adicionar imagens” para enviar uma ou várias.</p>
      )}
      {vm.items.length > 0 && (
        <ul className={cssClass("reference-gallery")}>
          {vm.items.map((reference) => {
            const state = vm.busy[reference.id]
            return (
              <li key={reference.id} className={cssClass("reference-item")}>
                <a href={reference.url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir imagem ${reference.name}`}>
                  <img src={reference.url} alt={`Referência ${reference.name}`} loading="lazy" />
                </a>
                <div className={cssClass("reference-actions")}>
                  <Button
                    size="small"
                    variant="neutral"
                    disabled={Boolean(state)}
                    iconStart={<Download className={cssClass("control-icon")} />}
                    onClick={() => vm.download(reference)}
                  >
                    {state === "downloading" ? "Baixando..." : "Baixar"}
                  </Button>
                  <Button
                    size="small"
                    variant="neutral"
                    disabled={Boolean(state)}
                    iconStart={<Trash2 className={cssClass("control-icon")} />}
                    onClick={() => {
                      if (window.confirm("Excluir esta referência? A imagem será removida definitivamente.")) vm.remove(reference)
                    }}
                  >
                    {state === "deleting" ? "Excluindo..." : "Excluir"}
                  </Button>
                </div>
                {vm.itemErrors[reference.id] && (
                  <p role="alert" className={cssClass("field-error")}>{vm.itemErrors[reference.id]}</p>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
