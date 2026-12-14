import styles from "./AgendaView.module.css"
import useAgendaViewModel from "../viewmodel/useAgendaViewModel.js"
import Calendario from "@/shared/ui/calendario/Calendario.jsx"
import { Botao, Seletor } from "@/shared/ui/controles/index.jsx"
import Painel from "@/shared/ui/painel/Painel.jsx"

export default function AgendaView({
  available,
  agenda,
  focus,
  setFocus,
  statusProjetos,
  getProjectStatus,
  onCreate,
  onInspect,
}) {
  const {
    view,
    setView,
    location,
    setLocation,
    activityType,
    setActivityType,
    projectStatus,
    setProjectStatus,
    dates,
    entries,
    locations,
    kinds,
    move,
    create,
  } = useAgendaViewModel({
    agenda,
    focus,
    setFocus,
    getProjectStatus,
    onCreate,
  })
  const filters = ({ close }) => (
    <div className={styles.filtros}>
      {[
        ["Local", location, setLocation, locations],
        [
          "Tipo",
          activityType,
          setActivityType,
          ["Todos", ...(kinds.length ? kinds : ["Sessão", "Tarefa", "Evento"])],
        ],
        [
          "Status do projeto",
          projectStatus,
          setProjectStatus,
          ["Todos", ...statusProjetos],
        ],
      ].map(([label, value, onChange, values]) => (
        <Seletor
          key={label}
          label={label}
          value={value}
          onChange={onChange}
          options={values.map((value) => ({ value, label: value }))}
        />
      ))}
      <div className={styles.acoes}>
        <Botao
          variant="subtle"
          size="small"
          onClick={() => {
            setLocation("Todos")
            setActivityType("Todos")
            setProjectStatus("Todos")
            close?.()
          }}
        >
          Limpar filtros
        </Botao>
      </div>
    </div>
  )
  if (available && agenda.listState === "error") {
    return (
      <Painel title="Agenda">
        <p role="alert">{agenda.loadError}</p>
        <Botao variant="neutral" onClick={agenda.reload}>
          Tentar novamente
        </Botao>
      </Painel>
    )
  }

  return (
    <>
      {!available ? (
        <p role="status">A agenda está indisponível no momento.</p>
      ) : (
        agenda.listState !== "success" && (
          <p role="status">Carregando agenda…</p>
        )
      )}
      <Calendario
        unavailable={!available || agenda.listState !== "success"}
        view={view}
        setView={setView}
        focus={focus}
        setFocus={setFocus}
        dates={dates}
        entries={available ? entries : []}
        move={move}
        {...(available ? { filters, create, inspect: onInspect } : {})}
      />
    </>
  )
}
