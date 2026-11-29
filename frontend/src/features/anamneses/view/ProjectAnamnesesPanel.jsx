import { useState } from "react"
import { Download, ExternalLink, FilePlus, RotateCw } from "lucide-react"
import { cssClass } from "../../../styles/classes.js"
import { Button, IconButton, InputField, Modal, SelectField, TextareaField } from "../../../ui/index.jsx"
import useProjectAnamnesesViewModel from "../viewmodel/useProjectAnamnesesViewModel.js"
import { HEALTH_ITEMS, emptyAnamneseForm, formatSessionLabel } from "../model/anamneseForm.js"

const STATUS_LABEL = { ready: "Pronta", pending: "Sem documento" }

/**
 * Seção "Anamneses" da tela do projeto.
 * `sessions`: sessões do projeto ({ id, label }) que ainda podem receber anamnese.
 * `defaults`: dados do cliente para pré-preencher (nome, telefone).
 */
export default function ProjectAnamnesesPanel({ token, projectId, sessions = [], defaults = {}, repository }) {
  const vm = useProjectAnamnesesViewModel(token, projectId, repository)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(() => emptyAnamneseForm(defaults))

  const withAnamnese = new Set(vm.items.map((item) => item.sessionId))
  const available = sessions.filter((session) => !withAnamnese.has(String(session.id)))

  const update = (key, value) => setForm((previous) => ({ ...previous, [key]: value }))
  const openForm = () => {
    vm.setFormError("")
    setForm(emptyAnamneseForm({ ...defaults, sessionId: available[0] ? String(available[0].id) : "" }))
    setOpen(true)
  }
  const submit = async () => {
    if (await vm.create(form)) setOpen(false)
  }

  return (
    <section className={cssClass("panel project-anamneses")} aria-label="Anamneses do projeto">
      <div className={cssClass("section-head")}>
        <div role="heading" aria-level={2} className={cssClass("text-heading")}>
          Anamneses
        </div>
        <IconButton
          size="small"
          className={cssClass("client-icon-button")}
          variant="neutral"
          aria-label="Gerar anamnese"
          title={available.length ? "Gerar anamnese" : "Todas as sessões já têm anamnese (ou não há sessões)"}
          disabled={available.length === 0}
          icon={<FilePlus className={cssClass("control-icon")} />}
          onClick={openForm}
        />
      </div>

      {vm.listState === "loading" && <p role="status">Carregando anamneses...</p>}
      {vm.listState === "error" && (
        <div role="alert">
          <p className={cssClass("field-error")}>{vm.loadError || "Não foi possível carregar as anamneses."}</p>
          <Button size="small" variant="neutral" onClick={vm.reload}>Tentar novamente</Button>
        </div>
      )}
      {vm.listState === "success" && vm.items.length === 0 && (
        <p role="status">
          {sessions.length === 0
            ? "Cadastre uma sessão neste projeto para poder gerar a anamnese."
            : "Nenhuma anamnese gerada ainda. Use o botão “Gerar anamnese”."}
        </p>
      )}

      {vm.items.length > 0 && (
        <ul className={cssClass("anamnese-list")}>
          {vm.items.map((item) => {
            const state = vm.busy[item.id]
            const error = vm.rowErrors[item.id]
            const ready = item.status === "ready"
            return (
              <li key={item.id} className={cssClass("anamnese-item")}>
                <div className={cssClass("anamnese-info")}>
                  <strong>{item.title}</strong>
                  <small>{formatSessionLabel(item.sessionDate)}</small>
                </div>
                <span className={cssClass(`tag ${ready ? "status-positive" : "status-pending"}`)}>
                  {state === "generating" ? "Gerando..." : STATUS_LABEL[item.status]}
                </span>
                <div className={cssClass("anamnese-actions")}>
                  {ready ? (
                    <>
                      <Button
                        as="a"
                        href={item.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="small"
                        variant="neutral"
                        iconStart={<ExternalLink className={cssClass("control-icon")} />}
                      >
                        Abrir
                      </Button>
                      <Button
                        size="small"
                        variant="neutral"
                        disabled={Boolean(state)}
                        iconStart={<Download className={cssClass("control-icon")} />}
                        onClick={() => vm.download(item.id)}
                      >
                        {state === "downloading" ? "Baixando..." : "Baixar"}
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="small"
                      variant="neutral"
                      disabled={Boolean(state)}
                      iconStart={<RotateCw className={cssClass("control-icon")} />}
                      onClick={() => vm.generate(item.id)}
                    >
                      {state === "generating" ? "Gerando..." : error ? "Tentar novamente" : "Gerar documento"}
                    </Button>
                  )}
                </div>
                {!ready && !error && !state && <p className={cssClass("anamnese-note")}>Documento indisponível: ainda não foi gerado.</p>}
                {error && <p role="alert" className={cssClass("field-error")}>{error}</p>}
              </li>
            )
          })}
        </ul>
      )}

      <Modal
        isOpen={open}
        title="Gerar anamnese"
        size="large"
        onClose={() => !vm.saving && setOpen(false)}
        footer={
          <div className={cssClass("editor-footer")}>
            <Button variant="neutral" disabled={vm.saving} onClick={() => setOpen(false)}>Cancelar</Button>
            <Button disabled={vm.saving} onClick={submit}>{vm.saving ? "Gerando..." : "Gerar anamnese"}</Button>
          </div>
        }
      >
        <div className={cssClass("editor-fields")}>
          <SelectField
            label="Sessão"
            value={form.sessionId}
            onChange={(value) => update("sessionId", value)}
            options={available.map((session) => ({ value: String(session.id), label: session.label }))}
          />
          <InputField label="Nome" value={form.name} onChange={(value) => update("name", value)} />
          <InputField label="Data de nascimento" type="date" value={form.birthDate} onChange={(value) => update("birthDate", value)} />
          <InputField label="Ocupação" value={form.occupation} onChange={(value) => update("occupation", value)} />
          <InputField label="Telefone" value={form.phone} onChange={(value) => update("phone", value)} />
          <InputField label="CPF" value={form.cpf} onChange={(value) => update("cpf", value)} />
          <InputField label="RG" value={form.rg} onChange={(value) => update("rg", value)} />
          <InputField label="Endereço" value={form.address} onChange={(value) => update("address", value)} />
          <fieldset className={cssClass("anamnese-health")}>
            <legend>Saúde (marque o que se aplica)</legend>
            {HEALTH_ITEMS.map(([key, label]) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={Boolean(form.health[key])}
                  onChange={(event) => update("health", { ...form.health, [key]: event.target.checked })}
                />{" "}
                {label}
              </label>
            ))}
          </fieldset>
          <TextareaField label="Observações do procedimento" value={form.notes} onChange={(value) => update("notes", value)} />
          {vm.formError && <p role="alert" className={cssClass("field-error")}>{vm.formError}</p>}
        </div>
      </Modal>
    </section>
  )
}
