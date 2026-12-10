import { cssClass } from "../../../styles/classes.js"
import { Button, InputField, Modal, SelectField, TextareaField } from "../../../ui/index.jsx"
import FormStepper from "../../../ui/FormStepper.jsx"
import DateTimeField from "../../../DateTimeField.jsx"
import ProjectImageField from "../../projects/view/ProjectImageField.jsx"
import ProjectSelectField from "../../projects/view/ProjectSelectField.jsx"
import { fieldsForStep, visibleFormFields } from "../model/formConfiguration.js"

export default function StudioEditorDialog({
  editor, form, fields, fieldErrors, projectImageFile, setProjectImageFile, onFieldChange,
  editorSteps, stepIndex, advanceStep, goBackStep, save, onClose, savingInEditor, locked,
  error, list, apiClientPage,
}) {
  const activeStep = editorSteps[stepIndex] || null
  const activeStepFields = activeStep ? fieldsForStep(editor, form, activeStep.id) : []
  const singlePageEditor = editor === "Agenda" && form.kind !== "Sessão"
  const showProgressInHeader = !singlePageEditor && editorSteps.length > 0
  const singlePageFields = singlePageEditor ? visibleFormFields(editor, form, "") || [] : []
  const close = () => { if (!locked) onClose() }

  return (
    <Modal
      className={cssClass("floating-glass")}
      isOpen={!!editor}
      lockBodyScroll={singlePageEditor}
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
              <FormStepper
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
          <Button
            variant="neutral"
            className={cssClass("editor-cancel")}
            disabled={locked}
            onClick={close}
          >
            Cancelar
          </Button>
          {singlePageEditor ? (
            <Button onClick={save} disabled={savingInEditor}>
              {savingInEditor
                ? "Salvando…"
                : form.id
                  ? "Salvar alterações"
                  : "Finalizar cadastro"}
            </Button>
          ) : (
            <FormStepper
              display="actions"
              editing={Boolean(form.id)}
              steps={editorSteps}
              currentIndex={stepIndex}
              onBack={goBackStep}
              onNext={advanceStep}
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
                    <ProjectImageField
                      file={projectImageFile}
                      onSelect={setProjectImageFile}
                      disabled={savingInEditor}
                    />
                    {fieldError && <p className={cssClass("field-error")}>{fieldError}</p>}
                  </div>
                )
              const SelectionField = ["Projetos", "Orçamentos"].includes(
                editor,
              )
                ? ProjectSelectField
                : SelectField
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
                    <DateTimeField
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
                  <TextareaField
                    label={label}
                    value={form[key] || ""}
                    onChange={update}
                    placeholder="Adicione as informações"
                  />
                  {fieldError && <p className={cssClass("field-error")}>{fieldError}</p>}
                </div>
              ) : (
                <div key={key} className={cssClass("field-with-error") }>
                  <InputField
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
