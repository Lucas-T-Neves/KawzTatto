import { useRef, useState } from "react"
import { Download, Upload } from "lucide-react"
import { Botao, Modal, Seletor } from "@/shared/ui/controles/index.jsx"
import Painel from "@/shared/ui/painel/Painel.jsx"
import MenuAcoes from "@/shared/ui/menu-acoes/MenuAcoes.jsx"
import { cssClass } from "@/shared/styles/classes.js"
import useAnamnesesProjetoViewModel from "../viewmodel/useAnamnesesProjetoViewModel.js"
import styles from "./Anamneses.module.css"
import DadosPdfView from "./DadosPdfView.jsx"

const hasPdf = (item) => Boolean(item?.pdfUrl) || item?.status === "READY"
const hasSigned = (item) => Boolean(item?.documentoAssinadoUrl)
const cancelled = (session) => session.statusSessao?.toUpperCase() === "CANCELADA"
const sessionLabel = (date) => date
  ? new Date(date).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })
  : "Sessão sem data"

export function SeletorSessaoAnamnese({ sessions, records, value, onChange, disabled }) {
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
    <Seletor
      label="Sessão correspondente"
      placeholder="Selecione a sessão"
      options={options}
      value={value}
      onChange={onChange}
      disabled={disabled}
    />
  )
}

export default function AnamnesesProjetoView({ projectId, clientId, token, professional }) {
  const [mode, setMode] = useState("")
  const [sessionId, setSessionId] = useState("")
  const [file, setFile] = useState(null)
  const fileInput = useRef(null)
  const vm = useAnamnesesProjetoViewModel(projectId, clientId, token, professional, Boolean(mode))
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
    if (await vm.download(record.id, signed)) closeModal()
  }
  const generate = async (data) => {
    if (await vm.generateAndDownload(session, record, data)) closeModal()
  }

  return (
    <>
      <Painel
        className="project-contracts"
        title="Anamnese"
        action={
          <MenuAcoes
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
            <Botao size="small" variant="subtle" onClick={vm.retryList}>Tentar novamente</Botao>
          </div>
        ) : !vm.list ? (
          <p role="status">Carregando fichas…</p>
        ) : vm.list.length === 0 ? (
          <div className={cssClass("empty")}><strong>Nenhuma ficha neste projeto.</strong></div>
        ) : (
          <div className={cssClass("record-list")}>
            {vm.list.map((item) => (
              <Botao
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
              </Botao>
            ))}
          </div>
        )}
      </Painel>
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
            <Botao variant="neutral" onClick={vm.resetForm}>Tentar novamente</Botao>
          </>
        ) : !vm.formOptions ? (
          <p role="status">Carregando sessões do projeto…</p>
        ) : (
          <div className={styles.dialogContent}>
            {uploadMode && <p className={styles.fileName}>Arquivo selecionado: <strong>{file?.name}</strong></p>}
            <SeletorSessaoAnamnese
              sessions={vm.formOptions.sessions}
              records={records}
              value={sessionId}
              onChange={(id) => {
                if (!uploadMode) setMode("download")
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
                <Botao disabled={vm.busy} onClick={submitUpload}>Vincular PDF à sessão</Botao>
              </>
            ) : (
              <>
                {(!record || mode === "copy") && (
                  <DadosPdfView key={sessionId} repository={vm.repository} recordId={record?.id}
                    client={vm.formOptions.client} session={session} professional={professional}
                    busy={vm.busy} onGenerate={generate} />
                )}
                {record && !hasPdf(record) && mode !== "copy" && (
                  <p>O PDF original usa os dados salvos nesta sessão. Para completar a ficha sem alterar o cadastro, faça uma cópia.</p>
                )}
                <div className={styles.actions}>
                  {record && mode !== "copy" && (
                    <>
                      {hasPdf(record)
                        ? <Botao disabled={vm.busy} onClick={() => submitDownload()}>Baixar ficha original</Botao>
                        : <Botao disabled={vm.busy} onClick={() => generate()}>Gerar e baixar PDF</Botao>}
                      <Botao variant="neutral" disabled={vm.busy} onClick={() => setMode("copy")}>
                        Preencher cópia
                      </Botao>
                    </>
                  )}
                  {mode === "copy" && <Botao variant="neutral" onClick={() => setMode("download")}>Voltar</Botao>}
                  {hasSigned(record) && (
                    <Botao variant="neutral" disabled={vm.busy} onClick={() => submitDownload(true)}>Baixar ficha assinada</Botao>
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
