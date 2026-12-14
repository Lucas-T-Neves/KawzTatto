import { useState } from "react"
import { addHour, prepararAgenda } from "../model/agendaModel.js"

export default function useAgendaViewModel({
  agenda,
  focus,
  setFocus,
  getProjectStatus,
  onCreate,
}) {
  const [view, setView] = useState("Mês")
  const [location, setLocation] = useState("Todos")
  const [activityType, setActivityType] = useState("Todos")
  const [projectStatus, setProjectStatus] = useState("Todos")
  const { calendarDate, month, dates, entries, locations, kinds } =
    prepararAgenda({
      agenda,
      focus,
      view,
      location,
      activityType,
      projectStatus,
      getProjectStatus,
    })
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

  const create = (kind, date, time) => {
    if (kind === "Projeto") {
      onCreate("Projetos")
      return
    }
    onCreate("Agenda", {
      kind,
      date: date || focus,
      start: time || "09:00",
      end: time ? addHour(time) : "",
    })
  }

  return {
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
  }
}
