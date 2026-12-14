export function addHour(time) {
  const [hours, minutes] = time.split(":").map((value) => Number(value) || 0)
  const total = hours * 60 + minutes + 60
  const nextHour = Math.floor((total % (24 * 60)) / 60)
  const nextMinute = total % 60
  return `${String(nextHour).padStart(2, "0")}:${String(nextMinute).padStart(2, "0")}`
}

export function prepararAgenda({
  agenda,
  focus,
  view,
  location,
  activityType,
  projectStatus,
  getProjectStatus,
}) {
  const calendarDate = new Date(`${focus}T12:00:00`)
  const year = calendarDate.getFullYear()
  const month = calendarDate.getMonth()
  const days = new Date(year, month + 1, 0).getDate()
  const offset = new Date(year, month, 1).getDay()
  const dates =
    view === "Mês"
      ? Array.from(
          { length: Math.ceil((offset + days) / 7) * 7 },
          (_, index) =>
            index < offset || index >= offset + days
              ? ""
              : `${focus.slice(0, 7)}-${String(index - offset + 1).padStart(2, "0")}`,
        )
      : Array.from({ length: view === "Semana" ? 7 : 1 }, (_, index) => {
          const date = new Date(calendarDate)
          date.setDate(
            date.getDate() + index - (view === "Semana" ? date.getDay() : 0),
          )
          return date.toLocaleDateString("en-CA")
        })
  const entries = agenda.activities.filter(
    (item) =>
      (location === "Todos" || item.location === location) &&
      (activityType === "Todos" || item.kind === activityType) &&
      (projectStatus === "Todos" ||
        getProjectStatus(item.projectId) === projectStatus),
  )
  const locations = [
    "Todos",
    ...new Set([
      "Mauá",
      "Vila Mariana",
      ...agenda.activities.map((item) => item.location).filter(Boolean),
    ]),
  ]
  const kinds = [
    ...new Set(agenda.activities.map((item) => item.kind).filter(Boolean)),
  ]

  return { calendarDate, month, dates, entries, locations, kinds }
}
