const DAY_MS = 24 * 60 * 60 * 1000

const pad2 = (value: number) => String(value).padStart(2, '0')

// Local calendar date (UTC would be off by one day early in the morning in UTC+7).
export const toDateInput = (date: Date) =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

export const todayInput = () => toDateInput(new Date())

// Moves a "yyyy-mm-dd" value by calendar days.
export const shiftDay = (value: string, days: number) => {
  const [year, month, day] = value.split('-').map(Number)
  return toDateInput(new Date(year, month - 1, day + days))
}

const startOfDay = (value: string | Date) => {
  const date = new Date(value)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

export const countNights = (from: string, to: string) =>
  Math.max(0, Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS) || 0)

// Two stays overlap when each one starts before the other ends (checkout day is free for the next guest).
export const isRangeOverlap = (startA: string, endA: string, startB: string, endB: string) =>
  startOfDay(startA) < startOfDay(endB) && startOfDay(startB) < startOfDay(endA)

// Accepts "yyyy-mm-dd[Thh:mm...]" or "dd/mm/yyyy" and returns "yyyy-mm-dd" ('' when unparseable).
export const toDateOnly = (value: string) => {
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`
  const vn = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(value)
  return vn ? `${vn[3]}-${vn[2].padStart(2, '0')}-${vn[1].padStart(2, '0')}` : ''
}

// API stores date-only values as UTC midnight.
export const toApiDate = (date: string) => `${date}T00:00:00.000Z`
