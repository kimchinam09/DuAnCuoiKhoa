import type { FormEvent } from 'react'
import type { Room } from '../../types/models'
import { formatApiDate, type BookingDraft } from '../../utils/booking'
import { formatPrice } from '../../utils/format'
import { FlagIcon } from '../Icons'
import DateRangePicker from './DateRangePicker'
import GuestStepper from './GuestStepper'
import RatingBadge from './RatingBadge'
import { useRoomBooking } from './useRoomBooking'

interface BookingCardProps {
  id: string
  room: Room
  rating: number
  reviewCount: number
  initial: BookingDraft
}

const getSubmitLabel = (isSubmitting: boolean, isChecking: boolean) => {
  if (isSubmitting) return 'Đang đặt phòng...'
  return isChecking ? 'Đang kiểm tra lịch trống...' : 'Đặt phòng'
}

const BookingCard = ({ id, room, rating, reviewCount, initial }: BookingCardProps) => {
  const booking = useRoomBooking(room, initial)
  const { price, nights } = booking
  const isBlocked = booking.isSubmitting || booking.isCheckingBookings || Boolean(booking.bookingsError)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    booking.submit()
  }

  return (
    <form
      id={id}
      onSubmit={handleSubmit}
      className="scroll-mt-28 rounded-2xl border border-line p-6 shadow-[0_6px_16px_rgba(0,0,0,0.12)]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p>
          <span className="text-2xl font-semibold">{formatPrice(room.giaTien)}</span>
          <span className="text-muted"> / đêm</span>
        </p>
        <RatingBadge rating={rating} reviewCount={reviewCount} reviewsHref="#reviews" />
      </div>

      <div className="mt-6 rounded-xl border border-muted">
        <DateRangePicker
          checkIn={booking.checkIn}
          checkOut={booking.checkOut}
          today={booking.today}
          bookings={booking.bookings}
          onChange={booking.setDates}
        />
        <GuestStepper value={booking.guests} max={booking.maxGuests} onChange={booking.setGuests} />
      </div>
      {booking.dateError && (
        <p role="alert" className="mt-2 text-sm text-primary">{booking.dateError}</p>
      )}

      {booking.bookingsError && (
        <div role="alert" className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-soft p-3 text-sm">
          <span>Không tải được lịch đặt phòng nên chưa thể đặt.</span>
          <button type="button" className="shrink-0 font-semibold underline" onClick={booking.reloadBookings}>
            Thử lại
          </button>
        </div>
      )}

      <button type="submit" className="btn-primary mt-4 w-full" disabled={isBlocked}>
        {getSubmitLabel(booking.isSubmitting, booking.isCheckingBookings)}
      </button>
      <p className="mt-3 text-center text-sm text-muted">Bạn vẫn chưa bị trừ tiền</p>

      {nights > 0 ? (
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="underline">{formatPrice(room.giaTien)} x {nights} đêm</dt>
            <dd>{formatPrice(price.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="underline">Phí dịch vụ</dt>
            <dd>{formatPrice(price.serviceFee)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-4 text-base font-semibold">
            <dt>Tổng</dt>
            <dd>{formatPrice(price.total)}</dd>
          </div>
        </dl>
      ) : (
        <p className="mt-4 text-center text-sm text-muted">Chọn ngày để xem tổng giá</p>
      )}

      {booking.upcomingBookings.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="text-sm font-semibold">Ngày đã có người đặt</p>
          <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto text-xs text-muted">
            {booking.upcomingBookings.map((item) => (
              <li key={item.id}>{formatApiDate(item.ngayDen)} – {formatApiDate(item.ngayDi)}</li>
            ))}
          </ul>
        </div>
      )}
      <button
        type="button"
        className="mx-auto mt-5 flex min-h-10 items-center gap-2 text-sm text-muted disabled:cursor-not-allowed disabled:opacity-60"
        disabled
      >
        <FlagIcon width={14} height={14} /> Báo cáo nhà/phòng cho thuê này (chưa hỗ trợ)
      </button>
    </form>
  )
}

export default BookingCard
