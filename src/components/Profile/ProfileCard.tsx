import { useRef, useState, type ChangeEvent } from 'react'
import { toast } from 'sonner'
import { uploadAvatar } from '../../services/userService'
import type { User } from '../../types/models'
import { getErrorMessage } from '../../utils/format'
import { validateImageFile } from '../../utils/validation'
import Avatar from '../Avatar'
import { CheckIcon } from '../Icons'

interface ProfileCardProps {
  user: User
  onUserChange: (user: User) => void
}

const ProfileCard = ({ user, onUserChange }: ProfileCardProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const invalid = validateImageFile(file)
    if (invalid) {
      toast.error(invalid)
      return
    }

    setIsUploading(true)
    try {
      const updated = await uploadAvatar(file)
      onUserChange({ ...user, ...updated })
      toast.success('Cập nhật ảnh đại diện thành công')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <aside className="space-y-6 md:sticky md:top-24 md:self-start">
      <section className="flex flex-col items-center rounded-2xl border border-line p-6 shadow-sm">
        <Avatar src={user.avatar} name={user.name} className="h-32 w-32 text-4xl" />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="mt-4 min-h-10 text-sm font-semibold underline transition-colors hover:text-primary disabled:opacity-60"
        >
          {isUploading ? 'Đang tải ảnh...' : 'Cập nhật ảnh'}
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </section>

      <section className="rounded-2xl border border-line p-6">
        <h2 className="text-lg font-semibold">Xác minh danh tính</h2>
        <p className="mt-2 text-sm text-muted">Xác thực danh tính của bạn với huy hiệu xác minh danh tính.</p>
        <button type="button" className="btn-outline mt-4 disabled:cursor-not-allowed disabled:opacity-60" disabled>
          Nhận huy hiệu (chưa hỗ trợ)
        </button>
      </section>

      <section className="rounded-2xl border border-line p-6">
        <h2 className="text-lg font-semibold">{user.name} đã xác nhận</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li className="flex items-center gap-2">
            <CheckIcon /> Địa chỉ email
          </li>
        </ul>
      </section>
    </aside>
  )
}

export default ProfileCard
