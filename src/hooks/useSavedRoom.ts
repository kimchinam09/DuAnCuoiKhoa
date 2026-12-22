import { useSyncExternalStore } from 'react'
import { getSavedRoomIds, saveRoomIds } from '../utils/storage'

let savedIds = getSavedRoomIds()
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const toggleSavedRoom = (roomId: number) => {
  savedIds = savedIds.includes(roomId) ? savedIds.filter((id) => id !== roomId) : [...savedIds, roomId]
  saveRoomIds(savedIds)
  listeners.forEach((listener) => listener())
}

// shortcut: favourites live in this browser only, move them to the server once the API supports it.
export const useSavedRoom = (roomId: number) => {
  const isSaved = useSyncExternalStore(subscribe, () => savedIds.includes(roomId))
  return { isSaved, toggleSaved: () => toggleSavedRoom(roomId) }
}
