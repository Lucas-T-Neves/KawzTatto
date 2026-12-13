import { useState } from "react"
import Calendar from "../../../Calendar.jsx"
import { cssClass } from "../../../styles/classes.js"
import { Button, SelectField } from "../../../ui/index.jsx"
import Panel from "../../../ui/Panel.jsx"

function addHour(time) {
  const [hours, minutes] = time.split(":").map((value) => Number(value) || 0)
  const total = hours * 60 + minutes + 60
  const nextHour = Math.floor((total % (24 * 60)) / 60)
  const nextMinute = total % 60
  return `${String(nextHour).padStart(2, "0")}:${String(nextMinute).padStart(2, "0")}`
}

export default function AgendaView({
  available, agenda, focus, setFocus, projectStatuses, getProjectStatus, onCreate, onInspect,
}) {
  const [view, setView] = useState("Mês")
  const [location, setLocation] = useState("Todos")
  const [activityType, setActivityType] = useState("Todos")
  const [projectStatus, setProjectStatus] = useState("Todos")
  const calendarDate = new Date(`${focus}T12:00:00`)
  const year = calendarDate.getFullYear()
  const month = calendarDate.getMonth()
  const days = new Date(year, month + 1, 0).getDate()
  const offset = new Date(year, month, 1).getDay()
  const dates = view === "Mês"
    ? Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, index) =>
        index < offset || index >= offset + days ? "" : `${focus.slice(0, 7)}-${String(index - offset + 1).padStart(2, "0")}`,
      )
    : Array.from({ length: view === "Semana" ? 7 : 1 }, (_, index) => {
        const date = new Date(calendarDate)
        date.setDate(date.getDate() + index - (view === "Semana" ? date.getDay() : 0))
        return date.toLocaleDateString("en-CA")
      })
  const entries = agenda.activities.filter((item) =>
    (location === "Todos" || item.location === location) &&
    (activityType === "Todos" || item.kind === activityType) &&
    (projectStatus === "Todos" || getProjectStatus(item.projectId) === projectStatus),
  )
  const locations = ["Todos", ...new Set(["Mauá", "Vila Mariana", ...agenda.activities.map((item) => item.location).filter(Boolean)])]
  const kinds = [...new Set(agenda.activities.map((item) => item.kind).filter(Boolean))]

  const move = (direction) => {
    const date = new Date(calendarDate)
    if (view === "Ano") {
      date.setFullYear(date.getFullYear() + direction)
    } else if (view === "Mês") {
      date.setDate(1)
      date.setMonth(month + direction)
    } else {
      date.setDate(date.getDate() + direction * (view === "Semana" ? 7 : 1))
    }
    setFocus(date.toLocaleDateString("en-CA"))
  }

  const filters = ({ close }) => (
    <div className={cssClass("calendar-filters")}>
      {[
        ["Local", location, setLocation, locations],
        ["Tipo", activityType, setActivityType, ["Todos", ...(kinds.length ? kinds : ["Sessão", "Tarefa", "Evento"])]],
        ["Status do projeto", projectStatus, setProjectStatus, ["Todos", ...projectStatuses]],
      ].map(([label, value, onChange, values]) => (
        <SelectField key={label} label={label} value={value} onChange={onChange} options={values.map((value) => ({ value, label: value }))} />
      ))}
      <div className={cssClass("calendar-filters-actions")}>
        <Button variant="subtle" size="small" onClick={() => {
          setLocation("Todos")
          setActivityType("Todos")
          setProjectStatus("Todos")
          close?.()
        }}>Limpar filtros</Button>
      </div>
    </div>
  )
  const create = (kind, date, time) => {
    if (kind === "Projeto") {
      onCreate("Projetos")
      return
    }
    onCreate("Agenda", { kind, date: date || focus, start: time || "09:00", end: time ? addHour(time) : "" })
  }

  if (available && agenda.listState === "error") {
    return (
      <Panel title="Agenda">
        <p role="alert">{agenda.loadError}</p>
        <Button variant="neutral" onClick={agenda.reload}>Tentar novamente</Button>
      </Panel>
    )
  }

  return (
    <>
      {!available ? (
        <p role="status">A agenda está indisponível no momento.</p>
      ) : agenda.listState !== "success" && (
        <p role="status">Carregando agenda…</p>
      )}
      <Calendar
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
