import { useLayoutEffect, useState } from "react"
import { createPortal } from "react-dom"
import styles from "./Anamneses.module.css"

const questions = [
  ["tratamentoMedico", "Tratamento médico"], ["cirurgiaRecente", "Cirurgia recente"],
  ["alergia", "Alergia"], ["gestante", "Gestante"], ["amamentando", "Amamentando"],
  ["marcapasso", "Marcapasso"], ["disturbioCirculatorio", "Distúrbio circulatório"],
  ["cancer", "Câncer"], ["usoDrogas", "Uso de drogas"], ["alimentou24h", "Alimentação nas últimas 24 h"],
  ["queloide", "Queloide"], ["diabetes", "Diabetes"], ["convulsoes", "Convulsões"],
  ["infectocontagiosas", "Doença infectocontagiosa"], ["vitiligo", "Vitiligo"],
  ["hipertensao", "Hipertensão"], ["anemia", "Anemia"], ["cardiopatia", "Cardiopatia"],
  ["hemofilia", "Hemofilia"], ["problemaPele", "Problema de pele"], ["hepatite", "Hepatite"],
  ["dormiuUltimaNoite", "Dormiu na última noite"],
]
const answer = (value) => value == null ? "(  ) Sim    (  ) Não" : value ? "Sim" : "Não"
const date = (value) => value?.slice(0, 10).split("-").reverse().join("/")

export default function CopiaAnamneseView({ frame, record, client, session, professional }) {
  const [body, setBody] = useState(null)
  useLayoutEffect(() => {
    const doc = frame.current.contentDocument
    doc.title = `Anamnese-${record.id}`
    doc.documentElement.lang = "pt-BR"
    setBody(doc.body)
  }, [frame, record.id])

  const health = record.saude ?? {}
  const procedure = record.procedimento ?? {}
  const details = questions.flatMap(([key, label]) =>
    health[key + "Especifique"] ? [label + " – " + health[key + "Especifique"]] : [])
  if (health.diabetesTipo) details.push("Tipo de diabetes – " + health.diabetesTipo)
  if (health.diabetesControlada != null) details.push("Diabetes controlada – " + answer(health.diabetesControlada))
  return (
    <>
      <iframe ref={frame} title="Cópia da anamnese" tabIndex={-1} aria-hidden="true" className={styles.printFrame} />
      {body && createPortal(
        <main>
          <style>{`
            @page { size:A4; margin:16mm; }
            body { margin:0; font:10pt/1.4 Arial,sans-serif; color:#18212c; overflow-wrap:anywhere; }
            header,article,footer { display:flex; justify-content:space-between; align-items:baseline; gap:4mm; }
            h1 { font-size:20pt; margin:0; }
            h2 { margin:5mm 0 2mm; font-size:11pt; border-bottom:1.5pt solid; padding-bottom:1mm; break-after:avoid; }
            section { display:grid; grid-template-columns:1fr 1fr; column-gap:7mm; }
            p,article { margin:0; padding:1.4mm 0; border-bottom:1px solid #bdc5cd; break-inside:avoid; }
            span { white-space:pre; font-size:9pt; }
            footer { margin-top:16mm; break-inside:avoid; }
            footer div { width:47%; text-align:center; border-top:1px solid; padding-top:2mm; }
          `}</style>
          <header><h1>Ficha de anamnese</h1><b>Cópia · Sessão {session.id}</b></header>
          <h2>Dados pessoais</h2>
          <p>Nome: {record.nome || client?.nome}</p>
          <section>
            <p>Data de nascimento: {date(record.dataNascimento)}</p><p>Ocupação: {record.ocupacao}</p>
            <p>Telefone: {record.telefone || client?.telefone}</p><p>WhatsApp: {answer(record.whatsapp)}</p>
            <p>RG: {record.rg}</p><p>CPF: {record.cpf || client?.cpf}</p>
          </section>
          <p>Endereço: {record.endereco}</p>
          <h2>Saúde</h2>
          <section>
            {questions.map(([key, label]) => (
              <article key={key}>{label}<span>{answer(health[key])}</span></article>
            ))}
          </section>
          <p>Detalhes: {[...details, health.outroProblema, record.dadosSaude].filter(Boolean).join(" · ")}</p>
          <h2>Procedimento</h2>
          <section>
            <p>Profissional: {procedure.profissional || professional}</p>
            <p>Data: {date(procedure.data || session.dataHorario)}</p>
          </section>
          <p>Local: {procedure.local}</p>
          <p>Observações: {[procedure.observacoes, record.preparacaoTatuagem].filter(Boolean).join(" · ")}</p>
          <footer><div>Assinatura do cliente</div><div>Data da assinatura</div></footer>
        </main>, body)}
    </>
  )
}
