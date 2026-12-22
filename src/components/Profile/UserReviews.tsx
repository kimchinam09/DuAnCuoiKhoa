import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import { getCommentsByUser } from '../../services/commentService'
import { getRoomsByIds } from '../../services/roomService'
import { formatMonthYear } from '../../utils/format'
import { StarIcon } from '../Icons'

const loadReviews = async (userId: number) => {
  const comments = await getCommentsByUser(userId)
  const rooms = await getRoomsByIds(comments.map((comment) => comment.maPhong))
  return comments
    .map((comment) => ({ ...comment, roomName: rooms.get(comment.maPhong)?.tenPhong ?? `Phòng #${comment.maPhong}` }))
    .sort((a, b) => b.id - a.id)
}

const UserReviews = ({ userId }: { userId: number }) => {
  const fetchReviews = useCallback(() => loadReviews(userId), [userId])
  const { data: reviews, isLoading, error, reload } = useFetch(fetchReviews, [])
  const [isOpen, setIsOpen] = useState(false)

  const renderList = () => {
    if (isLoading) return <p className="text-muted">Đang tải đánh giá...</p>
    if (error) {
      return (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-primary">
          <span>{error}</span>
          <button type="button" className="btn-outline" onClick={reload}>
            Thử lại
          </button>
        </div>
      )
    }
    if (!reviews.length) return <p className="text-muted">Bạn chưa có đánh giá nào</p>
    return (
      <ul className="space-y-4">
        {reviews.map((review) => (
          <li key={review.id} className="rounded-2xl border border-line p-4">
            <Link to={`/room/${review.maPhong}`} className="break-words font-semibold underline">
              {review.roomName}
            </Link>
            <p className="mt-1 text-sm text-muted">
              {review.saoBinhLuan}/5 sao · {formatMonthYear(review.ngayBinhLuan)}
            </p>
            <p className="mt-2 break-words">{review.noiDung}</p>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      <p className="mt-4 flex items-center gap-1.5 font-semibold">
        <StarIcon width="1em" height="1em" className="text-primary" />
        {isLoading || error ? 'Đánh giá' : `${reviews.length} đánh giá`}
      </p>
      <hr className="my-6 border-line" />
      <button
        type="button"
        className="inline-flex min-h-10 items-center font-semibold underline transition hover:text-muted"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
      >
        Đánh giá của bạn
      </button>
      {isOpen && <div className="mt-3">{renderList()}</div>}
    </>
  )
}

export default UserReviews
