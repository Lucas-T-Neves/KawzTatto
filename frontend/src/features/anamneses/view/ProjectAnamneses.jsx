import { useRef, useState } from "react"
import { Download, Upload } from "lucide-react"
import { Button, Modal, SelectField } from "../../../ui/index.jsx"
import Panel from "../../../ui/Panel.jsx"
import AddActionMenu from "../../../ui/AddActionMenu.jsx"
import { cssClass } from "../../../styles/classes.js"
import useProjectAnamneses from "../viewmodel/useProjectAnamneses.js"
import styles from "./Anamneses.module.css"

const hasPdf = (item) => Boolean(item?.pdfUrl) || item?.status === "READY"
const hasSigned = (item) => Boolean(item?.documentoAssinadoUrl)
const cancelled = (session) => session.statusSessao?.toUpperCase() === "CANCELADA"
const sessionLabel = (date) => date
  ? new Date(date).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })
  : "Sessão sem data"

export function AnamneseSessionPicker({ sessions, records, value, onChange, disabled }) {
  const options = sessions
    .filter((session) => !cancelled(session) || records.has(String(session.id)))
    .map((session) => {
      const id = String(session.id)
      const label = sessionLabel(session.dataHorario)
      return { value: id, label: records.has(id) ? `${label} · Ficha cadastrada` : label }
    })
  if (!options.length) {
    return <p>Nenhuma sessão disponível para anamnese neste projeto.</p>
  }
  return (
    <SelectField
      label="Sessão correspondente"
      placeholder="Selecione a sessão"
      options={options}
      value={value}
      onChange={onChange}
      disabled={disabled}
    />
  )
}

export default function ProjectAnamneses({ projectId, clientId, token, professional }) {
  const [mode, setMode] = useState("")
  const [sessionId, setSessionId] = useState("")
  const [file, setFile] = useState(null)
  const fileInput = useRef(null)
  const vm = useProjectAnamneses(projectId, clientId, token, professional, Boolean(mode))
  const records = new Map((vm.list || []).map((item) => [String(item.sessaoId), item]))
  const record = records.get(sessionId)
  const session = vm.formOptions?.sessions.find((item) => String(item.id) === sessionId)
  const uploadMode = mode === "upload"

  const closeModal = () => {
    vm.clearActionError()
    setMode("")
    setFile(null)
  }
  const openModal = (nextMode, selectedId = "") => {
    vm.resetForm()
    setSessionId(String(selectedId))
    setMode(nextMode)
  }
  const selectFile = (event) => {
    const selectedFile = event.currentTarget.files[0]
    event.currentTarget.value = ""
    if (!selectedFile) return
    setFile(selectedFile)
    openModal("upload")
  }
  const submitUpload = async () => {
    if (session && await vm.uploadSigned(session, record, file)) closeModal()
  }
  const submitDownload = async (signed = false) => {
    const success = signed || hasPdf(record)
      ? await vm.download(record.id, signed)
      : await vm.generateAndDownload(session, record)
    if (success) closeModal()
  }

  return (
    <>
      <Panel
        className="project-contracts"
        title="Anamnese"
        action={
          <AddActionMenu
            label="Opções de anamnese"
            title="Anamnese"
            variant="neutral"
            className={cssClass("client-icon-button")}
            disabled={!vm.list || vm.busy}
            options={[
              { text: "Baixar anamnese", Icon: Download, onSelect: () => openModal("download") },
              { text: "Enviar anamnese preenchida", Icon: Upload, onSelect: () => fileInput.current?.click() },
            ]}
          />
        }
      >
        <input ref={fileInput} type="file" accept=".pdf,application/pdf" hidden onChange={selectFile} />
        {vm.loadError ? (
          <div>
            <p role="alert">{vm.loadError}</p>
            <Button size="small" variant="subtle" onClick={vm.retryList}>Tentar novamente</Button>
          </div>
        ) : !vm.list ? (
          <p role="status">Carregando fichas…</p>
        ) : vm.list.length === 0 ? (
          <div className={cssClass("empty")}><strong>Nenhuma ficha neste projeto.</strong></div>
        ) : (
          <div className={cssClass("record-list")}>
            {vm.list.map((item) => (
              <Button
                key={item.id}
                variant="subtle"
                className={cssClass("record-button")}
                disabled={vm.busy}
                onClick={() => openModal("download", item.sessaoId)}
              >
                <span className={cssClass("record-content")}>
                  <span className={cssClass("record-main")}>
                    <strong>{item.titulo}</strong>
                    <small>{sessionLabel(item.sessaoDataHorario)}</small>
                  </span>
                  <span className={cssClass(`tag ${hasSigned(item) || hasPdf(item) ? "status-positive" : "status-pending"}`)}>
                    {hasSigned(item) ? "Assinada" : hasPdf(item) ? "Ficha gerada" : "PDF pendente"}
                  </span>
                </span>
              </Button>
            ))}
          </div>
        )}
      </Panel>
      <Modal
        isOpen={Boolean(mode)}
        className={cssClass("floating-glass")}
        size="medium"
        title={uploadMode ? "Enviar anamnese preenchida" : "Baixar anamnese"}
        onClose={() => !vm.busy && closeModal()}
      >
        {vm.formLoadError ? (
          <>
            <p role="alert">{vm.formLoadError}</p>
            <Button variant="neutral" onClick={vm.resetForm}>Tentar novamente</Button>
          </>
        ) : !vm.formOptions ? (
          <p role="status">Carregando sessões do projeto…</p>
        ) : (
          <div className={styles.dialogContent}>
            {uploadMode && <p className={styles.fileName}>Arquivo selecionado: <strong>{file?.name}</strong></p>}
            <AnamneseSessionPicker
              sessions={vm.formOptions.sessions}
              records={records}
              value={sessionId}
              onChange={(id) => {
                setSessionId(id)
                vm.clearActionError()
              }}
              disabled={vm.busy}
            />
            {vm.actionError && <p className={cssClass("validation-error")} role="alert">{vm.actionError}</p>}
            {vm.busy && <p role="status">Processando ficha…</p>}
            {session && (uploadMode ? (
              <>
                {hasSigned(record) && <p>O envio substituirá o PDF assinado desta sessão.</p>}
                <Button disabled={vm.busy} onClick={submitUpload}>Vincular PDF à sessão</Button>
              </>
            ) : (
              <>
                {!hasPdf(record) && (
                  <p>Os dados cadastrados serão preenchidos no PDF. Os demais campos são preenchidos à mão na sessão.</p>
                )}
                <div className={styles.actions}>
                  <Button disabled={vm.busy} onClick={() => submitDownload()}>
                    {hasPdf(record) ? "Baixar ficha original" : "Gerar e baixar PDF"}
                  </Button>
                  {hasSigned(record) && (
                    <Button variant="neutral" disabled={vm.busy} onClick={() => submitDownload(true)}>Baixar ficha assinada</Button>
                  )}
                </div>
              </>
            ))}
          </div>
        )}
      </Modal>
    </>
  )
}
