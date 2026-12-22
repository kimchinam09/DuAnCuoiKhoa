import { ChevronRightIcon } from '../Icons'

interface RoomMapProps {
  query: string
  isOpen: boolean
  onCollapse: () => void
}

const RoomMap = ({ query, isOpen, onCollapse }: RoomMapProps) => (
  <>
    <a
      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-outline w-fit lg:hidden"
    >
      Xem bản đồ
    </a>
    <aside className={`sticky top-24 hidden h-[calc(100vh-7rem)] overflow-hidden rounded-2xl ${isOpen ? 'lg:block' : ''}`}>
      <iframe
        title="Bản đồ khu vực"
        src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=13&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-full w-full border-0"
      />
      <button
        type="button"
        aria-label="Thu gọn bản đồ"
        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-md transition hover:bg-soft"
        onClick={onCollapse}
      >
        <ChevronRightIcon width={16} height={16} />
      </button>
    </aside>
  </>
)

export default RoomMap
