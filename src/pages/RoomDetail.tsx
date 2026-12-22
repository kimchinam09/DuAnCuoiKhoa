import { useCallback, useEffect, useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import BookingCard from '../components/RoomDetail/BookingCard'
import MobileBookingBar from '../components/RoomDetail/MobileBookingBar'
import RoomAmenities from '../components/RoomDetail/RoomAmenities'
import RoomGallery from '../components/RoomDetail/RoomGallery'
import RoomHeader from '../components/RoomDetail/RoomHeader'
import RoomOverview from '../components/RoomDetail/RoomOverview'
import RoomReviews from '../components/RoomDetail/RoomReviews'
import Spinner from '../components/Spinner'
import { useFetch } from '../hooks/useFetch'
import { getCommentsByRoom } from '../services/commentService'
import { getRoomById } from '../services/roomService'
import type { Comment, Room } from '../types/models'
import { getAverageRating } from '../utils/booking'
import { parseSearchQuery } from '../utils/searchQuery'

const BOOKING_CARD_ID = 'booking-card'

const isValidId = (id: number) => Number.isInteger(id) && id > 0

const RoomNotFound = () => (
  <div className="container-page py-16">
    <EmptyState title="Không tìm thấy phòng" description="Phòng không tồn tại hoặc đã bị xóa." />
    <div className="mt-6 text-center">
      <Link to="/" className="btn-primary">Về trang chủ</Link>
    </div>
  </div>
)

const RoomDetailContent = ({ roomId }: { roomId: number }) => {
  const [searchParams] = useSearchParams()
  const fetchRoom = useCallback(() => (isValidId(roomId) ? getRoomById(roomId) : Promise.resolve(null)), [roomId])
  const fetchComments = useCallback(() => (isValidId(roomId) ? getCommentsByRoom(roomId) : Promise.resolve([])), [roomId])
  const roomState = useFetch<Room | null>(fetchRoom, null)
  const comments = useFetch<Comment[]>(fetchComments, [])
  const setComments = comments.setData
  const room = roomState.data
  const rating = useMemo(() => getAverageRating(comments.data), [comments.data])
  const addComment = useCallback((comment: Comment) => setComments((list) => [comment, ...list]), [setComments])

  useEffect(() => {
    if (room) document.title = `${room.tenPhong} - Airbnb`
  }, [room])

  if (roomState.isLoading) return <Spinner className="py-32" />

  if (roomState.error) {
    return (
      <div className="container-page py-16">
        <ErrorState message={roomState.error} onRetry={roomState.reload} />
        <div className="mt-6 text-center">
          <Link to="/" className="font-semibold underline">Về trang chủ</Link>
        </div>
      </div>
    )
  }

  if (!room) return <RoomNotFound />

  const query = parseSearchQuery(searchParams)
  const initialBooking = {
    checkIn: query.checkIn,
    checkOut: query.checkOut,
    guests: Math.min(Math.floor(query.guests ?? 1), Math.max(1, room.khach)),
  }

  return (
    <div className="container-page animate-fade-in pt-6 pb-32 lg:pb-16">
      <RoomHeader roomId={room.id} name={room.tenPhong} locationId={room.maViTri} rating={rating} reviewCount={comments.data.length} />
      <RoomGallery src={room.hinhAnh} alt={room.tenPhong} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,58fr)_minmax(0,36fr)] lg:gap-[6%]">
        <div>
          <RoomOverview room={room} />
          <RoomAmenities room={room} />
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <BookingCard
            id={BOOKING_CARD_ID}
            room={room}
            rating={rating}
            reviewCount={comments.data.length}
            initial={initialBooking}
          />
        </div>
      </div>

      <RoomReviews roomId={room.id} rating={rating} comments={comments} onAdded={addComment} />
      <MobileBookingBar price={room.giaTien} targetId={BOOKING_CARD_ID} />
    </div>
  )
}

const RoomDetail = () => {
  const { roomId } = useParams()
  return <RoomDetailContent key={roomId} roomId={Number(roomId)} />
}

export default RoomDetail
