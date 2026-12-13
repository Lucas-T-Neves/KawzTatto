const millisecondsPerDay = 86_400_000

export function orderSessionReminders(reminders, today = new Date()) {
  const currentDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return reminders.map((reminder) => {
    const day = Date.parse(`${reminder.data}T00:00:00Z`)
    const daysAway = Number.isFinite(day) ? (day - currentDay) / millisecondsPerDay : Infinity
    const tone = reminder.tipo !== "PRE_TATUAGEM" || daysAway < 0 || daysAway > 7
      ? "neutral"
      : daysAway <= 2 ? "urgent" : "upcoming"
    return { reminder, daysAway, tone }
  }).sort((a, b) => (
    Math.abs(a.daysAway) - Math.abs(b.daysAway) || b.daysAway - a.daysAway
  ))
}
