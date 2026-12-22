import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { toast, Toaster } from 'sonner'
import './assets/css/main.css'
import ProtectedRoute from './components/ProtectedRoute'
import BookingManagement from './pages/AdminPages/BookingManagement'
import LocationManagement from './pages/AdminPages/LocationManagement'
import RoomManagement from './pages/AdminPages/RoomManagement'
import UserManagement from './pages/AdminPages/UserManagement'
import HomePage from './pages/HomePage'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Profile from './pages/Profile'
import Register from './pages/Register'
import RoomDetail from './pages/RoomDetail'
import RoomList from './pages/RoomList'
import { logout } from './redux/reducers/userReducer'
import { store } from './redux/store'
import { onUnauthorized } from './services/api'
import AdminTemplate from './templates/AdminTemplate'
import HomeTemplate from './templates/HomeTemplate'

onUnauthorized(() => {
  store.dispatch(logout())
  toast.error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại')
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <Routes>
          <Route element={<HomeTemplate />}>
            <Route index element={<HomePage />} />
            <Route path="rooms/:locationId" element={<RoomList />} />
            <Route path="room/:roomId" element={<RoomDetail />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route element={<ProtectedRoute />}>
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route element={<ProtectedRoute role="ADMIN" />}>
            <Route path="admin" element={<AdminTemplate />}>
              <Route index element={<Navigate to="users" replace />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="locations" element={<LocationManagement />} />
              <Route path="rooms" element={<RoomManagement />} />
              <Route path="bookings" element={<BookingManagement />} />
            </Route>
          </Route>
        </Routes>
        <Toaster position="top-center" richColors />
      </Provider>
    </BrowserRouter>
  </StrictMode>,
)
