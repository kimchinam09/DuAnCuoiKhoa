import { useCallback } from 'react'
import { toast } from 'sonner'
import { useFetch } from '../../hooks/useFetch'
import { useSavedRoom } from '../../hooks/useSavedRoom'
import { getLocationById } from '../../services/locationService'
import type { Location } from '../../types/models'
import { AwardIcon, HeartIcon, ShareIcon } from '../Icons'
import RatingBadge from './RatingBadge'

interface RoomHeaderProps {
  roomId: number
  name: string
  locationId: number
  rating: number
  reviewCount: number
}

const actionClass = 'inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold underline transition hover:bg-soft'

const shareCurrentPage = async (title: string) => {
  const url = window.location.href
  if (navigator.share) {
    await navigator.share({ title, url }).catch(() => undefined)
    return
  }
  try {
    await navigator.clipboard.writeText(url)
    toast.success('Đã sao chép liên kết phòng')
  } catch {
    toast.error('Không thể sao chép liên kết')
  }
}

const formatFullLocation = (location: Location | null) =>
  location ? [location.tenViTri, location.tinhThanh, location.quocGia].filter(Boolean).join(', ') : ''

const RoomHeader = ({ roomId, name, locationId, rating, reviewCount }: RoomHeaderProps) => {
  const { isSaved, toggleSaved } = useSavedRoom(roomId)
  const fetchLocation = useCallback(() => getLocationById(locationId), [locationId])
  const { data: location } = useFetch<Location | null>(fetchLocation, null)
  const locationText = formatFullLocation(location)

  return (
    <section>
      <h1 className="text-2xl font-semibold leading-tight md:text-[26px]">{name}</h1>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <RatingBadge rating={rating} reviewCount={reviewCount} reviewsHref="#reviews" />
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-muted">
            <AwardIcon width={14} height={14} className="text-primary" />
            Chủ nhà siêu cấp
          </span>
          {locationText && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold underline">{locationText}</span>
            </>
          )}
        </div>
        <div className="-mx-3 flex items-center">
          <button type="button" className={actionClass} onClick={() => shareCurrentPage(name)}>
            <ShareIcon width={16} height={16} /> Chia sẻ
          </button>
          <button
            type="button"
            className={actionClass}
            aria-pressed={isSaved}
            onClick={toggleSaved}
          >
            <HeartIcon
              width={16}
              height={16}
              className={`transition ${isSaved ? 'scale-110 fill-primary text-primary' : ''}`}
            />
            {isSaved ? 'Đã lưu' : 'Lưu'}
          </button>
        </div>
      </div>
    </section>
  )
}

export default RoomHeader
