
import { fetchRooms, addRoom } from './api'

export async function getRooms() {
  return fetchRooms()
}

export async function setRooms(room) {
  return addRoom(room)
}

/**
 * Allocate the smallest room that satisfies:
 * - capacity >= students
 * - hasAC === needsAC
 * - hasAttachedWashroom === needsWashroom
 * @param {Array<{roomNo: string, capacity: number, hasAC: boolean, hasAttachedWashroom: boolean}>} rooms
 * @param {number} students
 * @param {boolean} needsAC
 * @param {boolean} needsWashroom
 * @returns {{ room: object | null, message: string }}
 */
export function allocateRoom(rooms, students, needsAC, needsWashroom) {
  const suitable = rooms
    .filter(
      (r) =>
        r.capacity >= students &&
        r.hasAC === needsAC &&
        r.hasAttachedWashroom === needsWashroom
    )
    .sort((a, b) => a.capacity - b.capacity)

  if (suitable.length === 0) {
    return { room: null, message: 'No room available' }
  }
  return { room: suitable[0], message: `Allocated: Room ${suitable[0].roomNo}` }
}
