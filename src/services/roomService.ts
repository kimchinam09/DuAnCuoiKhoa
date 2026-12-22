import type { PagedResult, PageQuery, Room } from '../types/models'
import { api, toFormData, unwrap } from './api'

export type RoomPayload = Omit<Room, 'id'> & { id?: number }

export const getRoomsPaged = (params: PageQuery) =>
  api.get('/phong-thue/phan-trang-tim-kiem', { params }).then(unwrap<PagedResult<Room>>)

export const getRoomsByLocation = (maViTri: number) =>
  api.get('/phong-thue/lay-phong-theo-vi-tri', { params: { maViTri } }).then(unwrap<Room[]>)

export const getRoomById = (id: number) => api.get(`/phong-thue/${id}`).then(unwrap<Room>)

// Rooms that fail to load (e.g. already deleted) are left out of the map.
export const getRoomsByIds = async (ids: number[]) => {
  const results = await Promise.allSettled([...new Set(ids)].map(getRoomById))
  return new Map(results.flatMap((result) => (result.status === 'fulfilled' ? [[result.value.id, result.value] as const] : [])))
}

export const createRoom = (payload: RoomPayload) => api.post('/phong-thue', payload).then(unwrap<Room>)

export const updateRoom = (id: number, payload: RoomPayload) => api.put(`/phong-thue/${id}`, payload).then(unwrap<Room>)

export const deleteRoom = (id: number) => api.delete(`/phong-thue/${id}`)

export const uploadRoomImage = (id: number, file: File) =>
  api.post('/phong-thue/upload-hinh-phong', toFormData(file), { params: { maPhong: id } }).then(unwrap<Room>)
