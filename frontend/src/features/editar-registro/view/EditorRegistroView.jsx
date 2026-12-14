import { classesDoModulo } from "@/shared/styles/classes.js"
import estilosLocais from "./EditorRegistroView.module.css"
import { Botao, CampoTexto, Modal, Seletor, CampoTextoLongo } from "@/shared/ui/controles/index.jsx"
import IndicadorEtapas from "@/shared/ui/indicador-etapas/IndicadorEtapas.jsx"
import CampoDataHora from "@/shared/ui/campo-data-hora/CampoDataHora.jsx"
import { CampoImagemProjeto } from "@/entities/projeto/index.js"
import { SeletorProjeto } from "@/entities/projeto/index.js"
import { camposDaEtapa, camposVisiveis } from "../model/configuracaoFormulario.js"

const { cssClass } = classesDoModulo(estilosLocais)

export default function EditorRegistroView({
  editor, form, fields, fieldErrors, arquivoImagemProjeto, definirArquivoImagemProjeto, onFieldChange,
  editorSteps, stepIndex, avancarEtapa, voltarEtapa, save, onClose, savingInEditor, locked,
  error, list, apiClientPage,
}) {
  const activeStep = editorSteps[stepIndex] || null
  const activeStepFields = activeStep ? camposDaEtapa(editor, form, activeStep.id) : []
  const singlePageEditor = editor === "Agenda" && form.kind !== "Sessão"
  const showProgressInHeader = !singlePageEditor && editorSteps.length > 0
  const singlePageFields = singlePageEditor ? camposVisiveis(editor, form, "") || [] : []
  const close = () => { if (!locked) onClose() }

  return (
    <Modal
      className={cssClass("floating-glass")}
      isOpen={!!editor}
      title={
        editor === "Financeiro"
          ? form.kind === "Despesa"
            ? "Registrar gasto"
            : "Registrar pagamento"
          : `${form.id ? "Editar" : "Cadastrar"} ${
              editor === "Agenda" ? form.kind : editor
            }`
      }
      onClose={close}
      size="large"
      headerContent={
        showProgressInHeader
          ? (
              <IndicadorEtapas
                display="progress"
                steps={editorSteps}
                currentIndex={stepIndex}
                editing={Boolean(form.id)}
              />
            )
          : null
      }
      footer={
        <div className={cssClass("editor-footer") }>
          <Botao
            variant="neutral"
            className={cssClass("editor-cancel")}
            disabled={locked}
            onClick={close}
          >
            Cancelar
          </Botao>
          {singlePageEditor ? (
            <Botao onClick={save} disabled={savingInEditor}>
              {savingInEditor
                ? "Salvando…"
                : form.id
                  ? "Salvar alterações"
                  : "Finalizar cadastro"}
            </Botao>
          ) : (
            <IndicadorEtapas
              display="actions"
              editing={Boolean(form.id)}
              steps={editorSteps}
              currentIndex={stepIndex}
              onBack={voltarEtapa}
              onNext={avancarEtapa}
              onFinish={save}
              finishing={savingInEditor}
              className={cssClass("editor-stepper")}
            />
          )}
        </div>
      }
    >
      <div
        className={cssClass(
          `wizard-editor ${
            editor === "Agenda"
              ? "activity-editor"
              : editor === "Clientes"
                ? "client-editor"
                : ["Projetos", "Orçamentos"].includes(editor)
                  ? "project-editor"
                  : ""
          }`,
        )}
      >
        <div className={cssClass("editor-fields wizard-fields")}>
          {fields
            .filter(([key]) =>
              singlePageEditor
                ? singlePageFields.includes(key)
                : !activeStep || activeStepFields.includes(key),
            )
            .map(([key, originalLabel, type]) => {
              const label =
                editor === "Agenda" &&
                form.kind === "Sessão" &&
                key === "name"
                  ? "Nome da sessão"
                  : editor === "Financeiro" && key === "name"
                    ? "Descrição do gasto"
                    : editor === "Financeiro" &&
                        key === "date" &&
                        form.kind !== "Despesa"
                      ? form.status === "Pendente"
                        ? "Vencimento"
                        : "Data do recebimento"
                      : originalLabel
              const update = (value) => onFieldChange(key, value)
              const fieldError = fieldErrors[key]
              if (editor === "Projetos" && type === "image")
                return form.id ? null : (
                  <div key={`${editor}-${form.id || "new"}-${key}`} className={cssClass("field-with-error") }>
                    <CampoImagemProjeto
                      file={arquivoImagemProjeto}
                      onSelect={definirArquivoImagemProjeto}
                      disabled={savingInEditor}
                    />
                    {fieldError && <p className={cssClass("field-error")}>{fieldError}</p>}
                  </div>
                )
              const SelectionField = ["Projetos", "Orçamentos"].includes(
                editor,
              )
                ? SeletorProjeto
                : Seletor
              if (Array.isArray(type))
                return (
                  <div key={key} className={cssClass("field-with-error") }>
                    <SelectionField
                      label={label}
                      value={form[key] || ""}
                      onChange={update}
                      options={type.map((value) => ({ value, label: value }))}
                    />
                    {fieldError && <p className={cssClass("field-error")}>{fieldError}</p>}
                  </div>
                )
              if (type && ["Clientes", "Projetos", "Agenda"].includes(type))
                return (
                  <div key={key} className={cssClass("field-with-error") }>
                    <SelectionField
                      label={label}
                      value={form[key] || ""}
                      onChange={update}
                      options={[
                        { value: "", label: "Selecione" },
                        ...list(type)
                          .filter((item) =>
                            type === "Agenda"
                              ? item.kind === "Sessão" &&
                                (!form.projectId ||
                                  item.projectId === form.projectId)
                              : type === "Projetos"
                                ? !form.clientId ||
                                  item.clientId === form.clientId
                                : true,
                          )
                          .map((item) => ({
                            value: item.id,
                            label: item.name,
                          })),
                      ]}
                    />
                    {fieldError && <p className={cssClass("field-error")}>{fieldError}</p>}
                  </div>
                )
              if (type === "date" || type === "time")
                return (
                  <div key={key} className={cssClass("field-with-error") }>
                    <CampoDataHora
                      label={label}
                      type={type}
                      value={form[key] || ""}
                      onChange={update}
                    />
                    {fieldError && <p className={cssClass("field-error")}>{fieldError}</p>}
                  </div>
                )
              return type === "textarea" ? (
                <div key={key} className={cssClass("field-with-error") }>
                  <CampoTextoLongo
                    label={label}
                    value={form[key] || ""}
                    onChange={update}
                    placeholder="Adicione as informações"
                  />
                  {fieldError && <p className={cssClass("field-error")}>{fieldError}</p>}
                </div>
              ) : (
                <div key={key} className={cssClass("field-with-error") }>
                  <CampoTexto
                    label={label}
                    type={type || "text"}
                    min={type === "number" ? "0" : undefined}
                    step={type === "number" ? "any" : undefined}
                    value={form[key] || ""}
                    maxLength={editor === "Clientes" && apiClientPage ? { name: 150, phone: 20, instagram: 100, status: 45, folder: 255 }[key] : undefined}
                    onChange={update}
                    placeholder={label}
                  />
                  {fieldError && <p className={cssClass("field-error")}>{fieldError}</p>}
                </div>
              )
            })}
        </div>
      </div>
      {editor === "Agenda" &&
        form.start &&
        form.end &&
        form.end < form.start && (
          <p className={cssClass("overnight-note")} role="status">
            O término às {form.end} será no dia seguinte.
          </p>
        )}
      {error && (
        <p className={cssClass("validation-error")} role="alert">{error}</p>
      )}
    </Modal>
  )
}
