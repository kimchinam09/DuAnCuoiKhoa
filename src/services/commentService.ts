import type { Comment, CommentPayload } from '../types/models'
import { api, unwrap } from './api'

export const getCommentsByRoom = (roomId: number) =>
  api.get(`/binh-luan/lay-binh-luan-theo-phong/${roomId}`).then(unwrap<Comment[]>)

export const getAllComments = () => api.get('/binh-luan').then(unwrap<(CommentPayload & { id: number })[]>)

export const getCommentsByUser = (userId: number) =>
  getAllComments().then((comments) => comments.filter((comment) => comment.maNguoiBinhLuan === userId))

export const createComment = (payload: CommentPayload) => api.post('/binh-luan', payload).then(unwrap<Comment>)

export const updateComment = (id: number, payload: CommentPayload) => api.put(`/binh-luan/${id}`, payload).then(unwrap<Comment>)

export const deleteComment = (id: number) => api.delete(`/binh-luan/${id}`).then(unwrap<unknown>)
