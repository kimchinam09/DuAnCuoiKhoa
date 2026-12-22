import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { usePopover } from '../../hooks/usePopover'
import type { Booking } from '../../types/models'
import { findConflict } from '../../utils/booking'
import { shiftDay, toDateInput } from '../../utils/date'
import { formatDate } from '../../utils/format'
import { ChevronLeftIcon, ChevronRightIcon } from '../Icons'

interface DateRangePickerProps {
  checkIn: string
  checkOut: string
  today: string
  bookings: Booking[]
  onChange: (checkIn: string, checkOut: string) => void
}

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
const KEY_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

const formatDay = (value: string) => formatDate(`${value}T00:00`)

const getMonthStart = (value: string, offset = 0) => {
  const date = new Date(`${value}T00:00`)
  return new Date(date.getFullYear(), date.getMonth() + offset, 1)
}

const getMonthDays = (month: Date) => {
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  return Array.from({ length: total }, (_, index) => toDateInput(new Date(month.getFullYear(), month.getMonth(), index + 1)))
}

const navClass = 'flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-soft disabled:cursor-not-allowed disabled:text-line'

const DateRangePicker = ({ checkIn, checkOut, today, bookings, onChange }: DateRangePickerProps) => {
  const { ref, isOpen, toggle, onKeyDown } = usePopover()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const shouldFocusDay = useRef(false)
  const monthCount = useMediaQuery('(min-width: 768px)') ? 2 : 1
  const firstDay = checkIn > today ? checkIn : today
  const [activeDay, setActiveDay] = useState(firstDay)
  const [month, setMonth] = useState(() => toDateInput(getMonthStart(firstDay)))
  const months = Array.from({ length: monthCount }, (_, index) => getMonthStart(month, index))
  const isPickingCheckOut = Boolean(checkIn) && !checkOut

  useEffect(() => {
    if (!shouldFocusDay.current) return
    shouldFocusDay.current = false
    ref.current?.querySelector<HTMLElement>(`[data-day="${activeDay}"]`)?.focus()
  }, [activeDay, isOpen, ref])

  const showMonthOf = (day: string) => {
    if (day < month) setMonth(toDateInput(getMonthStart(day)))
    else if (day >= toDateInput(getMonthStart(month, monthCount))) setMonth(toDateInput(getMonthStart(day, 1 - monthCount)))
  }

  const togglePopover = () => {
    if (!isOpen) {
      shouldFocusDay.current = true
      setActiveDay(firstDay)
      setMonth(toDateInput(getMonthStart(firstDay)))
    }
    toggle()
  }

  const close = () => {
    toggle()
    triggerRef.current?.focus()
  }

  const canCheckOut = (day: string) => isPickingCheckOut && day > checkIn && !findConflict(bookings, checkIn, day)
  const canCheckIn = (day: string) => day >= today && !findConflict(bookings, day, shiftDay(day, 1))

  const pickDay = (day: string) => {
    setActiveDay(day)
    if (canCheckOut(day)) {
      onChange(checkIn, day)
      close()
    } else if (canCheckIn(day)) {
      onChange(day, '')
    }
  }

  const moveMonth = (step: number) => {
    const next = toDateInput(getMonthStart(month, step))
    setMonth(next)
    setActiveDay(next > today ? next : today)
  }

  const handleDayKeyDown = (event: KeyboardEvent) => {
    const step = KEY_STEPS[event.key]
    if (!step) return
    event.preventDefault()
    const next = shiftDay(activeDay, step)
    if (next < today) return
    shouldFocusDay.current = true
    setActiveDay(next)
    showMonthOf(next)
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    onKeyDown(event)
    if (event.key === 'Escape') triggerRef.current?.focus()
  }

  const renderDay = (day: string) => {
    const isDisabled = !canCheckOut(day) && !canCheckIn(day)
    const isEdge = day === checkIn || day === checkOut
    const isInRange = Boolean(checkIn && checkOut) && day > checkIn && day < checkOut
    const tone = isEdge
      ? 'bg-ink font-semibold text-white'
      : isDisabled
        ? 'cursor-not-allowed text-muted line-through opacity-60'
        : 'font-medium hover:ring-1 hover:ring-ink'
    return (
      <button
        key={day}
        type="button"
        data-day={day}
        tabIndex={day === activeDay ? 0 : -1}
        aria-label={`${formatDay(day)}${isDisabled ? ', không thể chọn' : ''}`}
        aria-pressed={isEdge}
        aria-disabled={isDisabled}
        className={`flex aspect-square items-center justify-center text-sm ${isInRange ? 'bg-soft' : 'rounded-full'} ${tone}`}
        onClick={() => pickDay(day)}
      >
        {Number(day.slice(-2))}
      </button>
    )
  }

  return (
    <div ref={ref} className="relative" onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="grid w-full grid-cols-2 divide-x divide-muted rounded-t-xl border-b border-muted text-left transition hover:bg-soft"
        onClick={togglePopover}
      >
        {[{ label: 'Nhận phòng', value: checkIn }, { label: 'Trả phòng', value: checkOut }].map(({ label, value }) => (
          <span key={label} className="px-3 py-2">
            <span className="block text-[10px] font-bold uppercase">{label}</span>
            <span className={`text-sm ${value ? '' : 'text-muted'}`}>{value ? formatDay(value) : 'Thêm ngày'}</span>
          </span>
        ))}
      </button>
      {isOpen && (
        <div
          role="dialog"
          aria-label="Chọn ngày nhận phòng và trả phòng"
          className="absolute right-0 top-full z-20 mt-2 w-full animate-fade-in rounded-2xl border border-line bg-white p-4 shadow-xl md:w-[640px]"
        >
          <div className="relative grid gap-8 md:grid-cols-2">
            <button type="button" className={`${navClass} absolute left-0 top-0`} aria-label="Tháng trước" disabled={month <= today} onClick={() => moveMonth(-1)}>
              <ChevronLeftIcon width={16} height={16} />
            </button>
            <button type="button" className={`${navClass} absolute right-0 top-0`} aria-label="Tháng sau" onClick={() => moveMonth(1)}>
              <ChevronRightIcon width={16} height={16} />
            </button>
            {months.map((start) => (
              <div key={toDateInput(start)}>
                <p className="flex h-10 items-center justify-center font-semibold" aria-live="polite">
                  Tháng {start.getMonth() + 1} năm {start.getFullYear()}
                </p>
                <div className="grid grid-cols-7 gap-y-0.5" onKeyDown={handleDayKeyDown}>
                  {WEEKDAYS.map((weekday) => (
                    <span key={weekday} aria-hidden="true" className="py-2 text-center text-xs font-semibold text-muted">{weekday}</span>
                  ))}
                  {Array.from({ length: (start.getDay() + 6) % 7 }, (_, index) => <span key={index} />)}
                  {getMonthDays(start).map(renderDay)}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">{isPickingCheckOut ? 'Chọn ngày trả phòng' : 'Chọn ngày nhận phòng'}. Ngày bị gạch là không đặt được.</p>
            <div className="ml-auto flex items-center gap-4">
              <button type="button" className="min-h-10 text-sm font-semibold underline" onClick={() => onChange('', '')}>Xóa ngày</button>
              <button type="button" className="min-h-10 rounded-lg bg-ink px-4 text-sm font-semibold text-white" onClick={close}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DateRangePicker
