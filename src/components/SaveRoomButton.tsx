import { useSavedRoom } from '../hooks/useSavedRoom'
import { HeartIcon } from './Icons'

const SaveRoomButton = ({ roomId, className }: { roomId: number; className: string }) => {
  const { isSaved, toggleSaved } = useSavedRoom(roomId)
  return (
    <button
      type="button"
      aria-label="Yêu thích"
      aria-pressed={isSaved}
      onClick={toggleSaved}
      className={`absolute z-10 flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-soft ${className}`}
    >
      <HeartIcon className={isSaved ? 'text-primary' : ''} fill={isSaved ? 'currentColor' : 'none'} />
    </button>
  )
}

export default SaveRoomButton
