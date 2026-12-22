import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import { getLocationById } from '../../services/locationService'
import { getRoomsByLocation } from '../../services/roomService'
import type { Location, Room } from '../../types/models'
import { formatDateRange, formatLocation } from '../../utils/format'
import { parseSearchQuery, toSearchString } from '../../utils/searchQuery'
import EmptyState from '../EmptyState'
import ErrorState from '../ErrorState'
import Pagination from '../Pagination'
import Spinner from '../Spinner'
import { DEFAULT_FILTERS, filterRooms, type RoomFilterValues } from './amenities'
import RoomCard from './RoomCard'
import RoomFilters from './RoomFilters'
import RoomMap from './RoomMap'
import { useInstantBook } from './useInstantBook'

const PAGE_SIZE = 6
const NO_ROOMS: Room[] = []

const RoomResults = ({ locationId }: { locationId: number }) => {
  const [params] = useSearchParams()
  const query = useMemo(() => parseSearchQuery(params), [params])
  const [requestedPage, setPage] = useState(1)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [pagedGuests, setPagedGuests] = useState(query.guests)
  const [isMapOpen, setIsMapOpen] = useState(true)
  const instantBook = useInstantBook(query)

  if (pagedGuests !== query.guests) {
    setPagedGuests(query.guests)
    setPage(1)
  }

  const fetchRooms = useCallback(() => getRoomsByLocation(locationId), [locationId])
  const fetchLocation = useCallback(() => getLocationById(locationId), [locationId])
  const { data: rooms, isLoading, error, reload } = useFetch(fetchRooms, NO_ROOMS)
  const { data: location } = useFetch<Location | null>(fetchLocation, null)

  const filtered = useMemo(
    () => filterRooms(rooms, { ...filters, guests: query.guests ?? 1, busyIds: instantBook.busyIds }),
    [rooms, query.guests, filters, instantBook.busyIds],
  )
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const page = Math.min(requestedPage, Math.max(totalPages, 1))
  const pageRooms = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const rangeStart = (page - 1) * PAGE_SIZE + 1
  const rangeEnd = Math.min(page * PAGE_SIZE, filtered.length)
  const isReady = !isLoading && !error
  const dateText = query.checkIn && query.checkOut ? ` · ${formatDateRange(query.checkIn, query.checkOut, '-')}` : ''

  const changePage = (value: number) => {
    setPage(value)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const changeFilters = (patch: Partial<RoomFilterValues>) => {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(1)
  }
  const toggleInstantBook = () => {
    setPage(1)
    void instantBook.toggle()
  }

  return (
    <div className={`container-page grid gap-8 py-8 ${isMapOpen ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]' : ''}`}>
      <section className="min-w-0">
        {isReady && <p className="text-sm text-muted">{filtered.length} chỗ ở{dateText}</p>}
        <div className="mb-5 mt-1 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold">{location ? `Chỗ ở tại ${location.tenViTri}` : 'Chỗ ở'}</h1>
          {!isMapOpen && (
            <button type="button" className="btn-outline hidden shrink-0 lg:inline-flex" onClick={() => setIsMapOpen(true)}>Hiện bản đồ</button>
          )}
        </div>
        <RoomFilters values={filters} isInstantBook={instantBook.isOn} onChange={changeFilters} onToggleInstantBook={toggleInstantBook} />
        {isLoading && <Spinner />}
        {!isLoading && error && <div className="mt-6"><ErrorState message={error} onRetry={reload} /></div>}
        {isReady && rooms.length === 0 && (
          <div className="mt-6"><EmptyState title="Chưa có chỗ ở tại địa điểm này" description="Hãy thử chọn địa điểm khác." /></div>
        )}
        {isReady && rooms.length > 0 && filtered.length === 0 && (
          <div className="mt-6"><EmptyState title="Không có chỗ ở phù hợp bộ lọc" description="Hãy bỏ bớt bộ lọc hoặc giảm số khách." /></div>
        )}
        {isReady && (
          <div className="mt-4">
            {pageRooms.map((room) => (
              <RoomCard key={room.id} room={room} provinceName={location?.tinhThanh ?? ''} search={toSearchString(query)} />
            ))}
          </div>
        )}
        {isReady && <Pagination currentPage={page} totalPages={totalPages} onPageChange={changePage} />}
        {isReady && filtered.length > 0 && (
          <div className="mt-4 space-y-1 text-center text-sm">
            <p>{rangeStart} – {rangeEnd}/{filtered.length} chỗ ở</p>
            <p className="text-xs text-muted">Áp dụng phụ phí. Có thể phát sinh thuế.</p>
          </div>
        )}
      </section>
      {location && <RoomMap query={formatLocation(location)} isOpen={isMapOpen} onCollapse={() => setIsMapOpen(false)} />}
    </div>
  )
}

export default RoomResults
