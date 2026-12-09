import assert from "node:assert/strict"
import test from "node:test"
import { orderSessionReminders } from "./sessionReminders.js"

test("orders reminders by distance and emphasizes closer upcoming sessions", () => {
  const reminders = [
    { sessaoId: 7613, data: "2026-11-23", tipo: "POS_TATUAGEM" },
    { sessaoId: 7611, data: "2026-12-15", tipo: "PRE_TATUAGEM" },
    { sessaoId: 7612, data: "2026-12-10", tipo: "PRE_TATUAGEM" },
  ]

  const ordered = orderSessionReminders(reminders, new Date(2026, 11, 8, 18))

  assert.deepEqual(ordered.map(({ reminder, daysAway, tone }) => [reminder.sessaoId, daysAway, tone]), [
    [7612, 2, "urgent"],
    [7611, 7, "upcoming"],
    [7613, -15, "neutral"],
  ])
  assert.equal(reminders[0].sessaoId, 7613)
})
