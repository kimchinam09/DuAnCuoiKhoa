import { useCallback, useState } from 'react'
import type { Room } from '../../types/models'
import Avatar from '../Avatar'
import Modal from '../Modal'
import { AwardIcon, CalendarIcon, HomeIcon, SparklesIcon } from '../Icons'

const DESCRIPTION_LIMIT = 300
// shortcut: only the first 1500 characters are translated to keep the URL short, use a translate API for longer text.
const TRANSLATE_LIMIT = 1500

const getTranslateUrl = (text: string) =>
  `https://translate.google.com/?${new URLSearchParams({ sl: 'auto', tl: 'vi', op: 'translate', text: text.slice(0, TRANSLATE_LIMIT) })}`

const CLEANING_TITLE = 'Vệ sinh tăng cường'
const CLEANING_STEPS = [
  'Chuẩn bị: thông gió phòng và dùng dụng cụ vệ sinh sạch.',
  'Làm sạch: quét bụi, hút bụi, lau sàn và giặt đồ vải.',
  'Khử trùng: xử lý các bề mặt hay chạm vào như tay nắm cửa, công tắc đèn.',
  'Kiểm tra: rà soát từng phòng theo danh sách.',
  'Sắp xếp lại: thay đồ dùng mới và chuẩn bị phòng cho khách tiếp theo.',
]

const highlights = [
  { icon: HomeIcon, title: 'Toàn bộ nhà', text: 'Bạn sẽ có chung cư cao cấp cho riêng mình.' },
  {
    icon: SparklesIcon,
    title: CLEANING_TITLE,
    text: 'Chủ nhà này đã cam kết thực hiện quy trình vệ sinh tăng cường 5 bước của Airbnb.',
  },
  {
    icon: AwardIcon,
    title: 'Chủ nhà siêu cấp',
    text: 'Chủ nhà siêu cấp là những chủ nhà có kinh nghiệm, được đánh giá cao và là những người cam kết mang lại quãng thời gian ở tuyệt vời cho khách.',
  },
  { icon: CalendarIcon, title: 'Miễn phí hủy trong 48 giờ', text: '' },
]

const RoomOverview = ({ room }: { room: Room }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isCleaningOpen, setIsCleaningOpen] = useState(false)
  const closeCleaning = useCallback(() => setIsCleaningOpen(false), [])
  const description = room.moTa?.trim() || 'Chủ nhà chưa cập nhật mô tả cho chỗ ở này.'
  const isLong = description.length > DESCRIPTION_LIMIT

  return (
    <>
      <section className="flex items-start justify-between gap-4 border-b border-line pb-6">
        <div>
          <h2 className="text-xl font-semibold">Toàn bộ căn hộ. Chủ nhà siêu cấp</h2>
          <p className="mt-1 text-muted">
            {room.khach} khách · {room.phongNgu} phòng ngủ · {room.giuong} giường · {room.phongTam} phòng tắm
          </p>
        </div>
        <Avatar name="Host" className="h-12 w-12 text-lg" />
      </section>

      <ul className="space-y-6 border-b border-line py-8">
        {highlights.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4">
            <Icon width={24} height={24} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">{title}</p>
              {text && (
                <p className="mt-0.5 text-sm text-muted">
                  {text}
                  {title === CLEANING_TITLE && (
                    <button type="button" className="ml-1 font-semibold text-ink underline" onClick={() => setIsCleaningOpen(true)}>
                      Hiển thị thêm
                    </button>
                  )}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <section className="border-b border-line py-8">
        {room.moTa?.trim() && (
          <a href={getTranslateUrl(description)} target="_blank" rel="noopener noreferrer" className="btn-outline mb-4 inline-flex">
            Dịch sang Tiếng Việt
          </a>
        )}
        <p className={`whitespace-pre-line leading-relaxed ${isExpanded ? '' : 'line-clamp-4'}`}>{description}</p>
        {isLong && (
          <button
            type="button"
            className="mt-3 inline-flex min-h-10 items-center font-semibold underline transition hover:text-muted"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded((value) => !value)}
          >
            {isExpanded ? 'Thu gọn' : 'Hiển thị thêm >'}
          </button>
        )}
      </section>
      <Modal title={CLEANING_TITLE} isOpen={isCleaningOpen} onClose={closeCleaning}>
        <ol className="list-decimal space-y-3 pl-5">
          {CLEANING_STEPS.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </Modal>
    </>
  )
}

export default RoomOverview
