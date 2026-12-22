import { useCallback, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useFetch } from '../../hooks/useFetch'
import { useAppSelector } from '../../redux/hooks'
import { createBooking, getBookings } from '../../services/bookingService'
import type { Booking, Room } from '../../types/models'
import {
  buildBookingPayload,
  calculatePrice,
  findConflict,
  formatApiDate,
  getUpcomingBookings,
  validateBooking,
  type BookingDraft,
} from '../../utils/booking'
import { countNights, todayInput } from '../../utils/date'
import { getErrorMessage } from '../../utils/format'
import { DATE_ERRORS, toSearchString } from '../../utils/searchQuery'

const conflictMessage = (booking: Booking) =>
  `Phòng đã có người đặt từ ${formatApiDate(booking.ngayDen)} đến ${formatApiDate(booking.ngayDi)}. Vui lòng chọn ngày khác.`

const getBookingDateError = (bookings: Booking[], checkIn: string, checkOut: string) => {
  if (!checkIn || !checkOut) return ''
  if (countNights(checkIn, checkOut) < 1) return DATE_ERRORS.checkOutBeforeCheckIn
  const conflict = findConflict(bookings, checkIn, checkOut)
  return conflict ? conflictMessage(conflict) : ''
}

export const useRoomBooking = (room: Room, initial: BookingDraft) => {
  const userLogin = useAppSelector((state) => state.userReducer.userLogin)
  const navigate = useNavigate()
  const location = useLocation()
  const [checkIn, setCheckIn] = useState(initial.checkIn)
  const [checkOut, setCheckOut] = useState(initial.checkOut)
  const [guests, setGuests] = useState(initial.guests)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // API has no "bookings by room" endpoint, so fetch all and filter on the client.
  const fetchBookings = useCallback(
    () => getBookings().then((list) => list.filter((booking) => booking.maPhong === room.id)),
    [room.id],
  )
  const bookingsState = useFetch<Booking[]>(fetchBookings, [])
  const bookings = bookingsState.data

  const today = todayInput()
  const maxGuests = Math.max(1, room.khach)
  const nights = checkIn && checkOut ? countNights(checkIn, checkOut) : 0

  const setDates = (nextCheckIn: string, nextCheckOut: string) => {
    setCheckIn(nextCheckIn)
    setCheckOut(nextCheckOut)
  }

  const redirectToLogin = () => {
    toast.info('Vui lòng đăng nhập để đặt phòng')
    const from = location.pathname + toSearchString({ checkIn, checkOut, guests })
    navigate('/login', { state: { from } })
  }

  const submit = async () => {
    if (!userLogin) {
      redirectToLogin()
      return
    }
    const draft = { checkIn, checkOut, guests }
    const error = validateBooking(draft, { maxGuests, today }) || getBookingDateError(bookings, checkIn, checkOut)
    if (error) {
      toast.error(error)
      return
    }
    const payload = buildBookingPayload(draft, room.id, userLogin.id)
    setIsSubmitting(true)
    try {
      const created = await createBooking(payload)
      bookingsState.setData((list) => [...list, { ...payload, id: created?.id ?? Date.now() }])
      setDates('', '')
      toast.success('Đặt phòng thành công!', {
        action: { label: 'Xem chuyến đi', onClick: () => navigate('/profile') },
      })
    } catch (submitError) {
      toast.error(getErrorMessage(submitError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    checkIn,
    checkOut,
    guests,
    nights,
    today,
    maxGuests,
    isSubmitting,
    isCheckingBookings: bookingsState.isLoading,
    bookingsError: bookingsState.error,
    reloadBookings: bookingsState.reload,
    bookings,
    price: calculatePrice(room.giaTien, nights),
    dateError: getBookingDateError(bookings, checkIn, checkOut),
    upcomingBookings: getUpcomingBookings(bookings, today),
    setDates,
    setGuests,
    submit,
  }
}
