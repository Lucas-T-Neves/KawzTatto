import { useRef } from "react"
import CopiaAnamneseView from "./CopiaAnamneseView.jsx"
import { Botao, CampoTexto, Seletor } from "@/shared/ui/controles/index.jsx"
import useDadosPdfViewModel from "../viewmodel/useDadosPdfViewModel.js"
import styles from "./Anamneses.module.css"

export default function DadosPdfView({ repository, recordId, busy, onGenerate, client, session, professional }) {
  const { field, data, record, error, retry, loading } = useDadosPdfViewModel(repository, recordId)
  const frame = useRef(null)
  if (error) return (
    <div>
      <p role="alert">{error}</p>
      <Botao variant="neutral" onClick={retry}>Tentar novamente</Botao>
    </div>
  )
  if (loading) return <p role="status">Carregando dados da ficha…</p>

  return (
    <form className={styles.dialogContent} onSubmit={(event) => {
      event.preventDefault()
      if (record) frame.current.contentWindow.print()
      else onGenerate(data())
    }}>
      {record ? (
        <p>Esta cópia usa um modelo local e não altera a ficha salva nem o PDF assinado. Na impressão, escolha “Salvar como PDF”.</p>
      ) : (
        <p>Confira os dados antes de gerar. Eles serão salvos na ficha de {client?.nome || "seu cliente"} e não poderão ser editados depois.</p>
      )}
      <div className={styles.fields}>
        <CampoTexto label="Data de nascimento" type="date" max={new Date().toLocaleDateString("sv-SE")}
          disabled={busy} {...field("dataNascimento")} />
        <CampoTexto label="Ocupação" maxLength={120} disabled={busy} {...field("ocupacao")} />
        <CampoTexto label="RG" maxLength={30} disabled={busy} {...field("rg")} />
        <Seletor label="O telefone é WhatsApp?" disabled={busy} {...field("whatsapp")}
          options={[
            { value: "", label: "Não informado" },
            { value: "true", label: "Sim" },
            { value: "false", label: "Não" },
          ]} />
        <CampoTexto label="Endereço" className={styles.fullRow} maxLength={500} disabled={busy} {...field("endereco")} />
      </div>
      {record && <CopiaAnamneseView frame={frame} record={{ ...record, ...data() }}
        client={client} session={session} professional={professional} />}
      <div className={styles.actions}>
        <Botao type="submit" disabled={busy}>{record ? "Imprimir ou salvar cópia" : "Gerar e baixar PDF"}</Botao>
      </div>
    </form>
  )
}
