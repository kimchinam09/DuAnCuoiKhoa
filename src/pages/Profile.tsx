import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import BookedRooms from '../components/Profile/BookedRooms'
import EditProfileModal from '../components/Profile/EditProfileModal'
import ProfileCard from '../components/Profile/ProfileCard'
import UserReviews from '../components/Profile/UserReviews'
import Spinner from '../components/Spinner'
import { useFetch } from '../hooks/useFetch'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { setUserLogin } from '../redux/reducers/userReducer'
import { getUserById } from '../services/userService'
import type { User } from '../types/models'

const Profile = () => {
  const dispatch = useAppDispatch()
  const userLogin = useAppSelector((state) => state.userReducer.userLogin) as User
  const fetchUser = useCallback(() => getUserById(userLogin.id), [userLogin.id])
  const { data, isLoading, error, setData } = useFetch<User | null>(fetchUser, null)
  const [isEditing, setIsEditing] = useState(false)
  const closeEditor = useCallback(() => setIsEditing(false), [])

  useEffect(() => {
    if (error) toast.error(error)
  }, [error])

  const user = data ?? userLogin
  const handleUserChange = (next: User) => {
    setData(next)
    dispatch(setUserLogin(next))
  }

  if (isLoading && !data) return <Spinner />

  return (
    <div className="container-page grid gap-10 py-8 md:grid-cols-[240px_1fr] lg:grid-cols-3 lg:gap-16 lg:py-12">
      <ProfileCard user={user} onUserChange={handleUserChange} />
      <div className="min-w-0 lg:col-span-2">
        <h1 className="break-words text-3xl font-semibold">Xin chào, tôi là {user.name}</h1>
        <button
          type="button"
          className="mt-4 inline-flex min-h-10 items-center font-semibold underline transition hover:text-muted"
          onClick={() => setIsEditing(true)}
        >
          Chỉnh sửa hồ sơ
        </button>
        <UserReviews userId={user.id} />
        <BookedRooms userId={user.id} />
      </div>
      {isEditing && <EditProfileModal user={user} isOpen onClose={closeEditor} onSaved={handleUserChange} />}
    </div>
  )
}

export default Profile
