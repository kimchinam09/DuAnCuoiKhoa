import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useClickOutside } from '../../hooks/useClickOutside'
import type { Location } from '../../types/models'
import { formatLocation, normalizeText } from '../../utils/format'
import { CloseIcon, MapPinIcon } from '../Icons'

interface LocationPickerProps {
  locations: Location[]
  error: string
  text: string
  onTextChange: (text: string) => void
  onSelect: (location: Location) => void
  isCompact?: boolean
}

const MAX_OPTIONS = 8

const LocationPicker = ({ locations, error, text, onTextChange, onSelect, isCompact = false }: LocationPickerProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const close = useCallback(() => setIsOpen(false), [])
  useClickOutside(containerRef, close)

  const keyword = normalizeText(text)
  const options = locations.filter((item) => normalizeText(formatLocation(item)).includes(keyword)).slice(0, MAX_OPTIONS)
  const optionId = useCallback((index: number) => `${listId}-${index}`, [listId])
  const hasActive = isOpen && activeIndex >= 0 && activeIndex < options.length

  useEffect(() => {
    if (hasActive) document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' })
  }, [hasActive, activeIndex, optionId])

  const choose = (location: Location) => {
    onSelect(location)
    setIsOpen(false)
  }

  const clearText = () => {
    onTextChange('')
    setActiveIndex(-1)
    setIsOpen(true)
    inputRef.current?.focus()
  }

  const moveActive = (step: number) => {
    const count = options.length
    if (count === 0) return
    setActiveIndex((index) => (index < 0 ? (step > 0 ? 0 : count - 1) : (index + step + count) % count))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') return close()
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setIsOpen(true)
      moveActive(event.key === 'ArrowDown' ? 1 : -1)
    }
    if (event.key === 'Enter' && hasActive) {
      event.preventDefault()
      choose(options[activeIndex])
    }
  }

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1">
      <label className={`flex flex-col px-4 py-2 ${isCompact ? '' : 'lg:px-8'} ${text ? 'pr-12 lg:pr-12' : ''}`}>
        {!isCompact && <span className="text-xs font-semibold">Địa điểm</span>}
        <input
          ref={inputRef}
          type="text"
          value={text}
          placeholder="Bạn sắp đi đâu?"
          autoComplete="off"
          role="combobox"
          aria-label="Địa điểm"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-activedescendant={hasActive ? optionId(activeIndex) : undefined}
          className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted"
          onFocus={() => setIsOpen(true)}
          onBlur={close}
          onChange={(event) => {
            onTextChange(event.target.value)
            setActiveIndex(-1)
            setIsOpen(true)
          }}
          onKeyDown={handleKeyDown}
        />
      </label>
      {text && (
        <button
          type="button"
          aria-label="Xóa địa điểm"
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-soft transition hover:bg-line"
          onPointerDown={(event) => event.preventDefault()}
          onClick={clearText}
        >
          <CloseIcon width={12} height={12} />
        </button>
      )}
      {isOpen && (
        <ul
          id={listId}
          role="listbox"
          className="animate-fade-in absolute left-0 top-full z-40 mt-3 max-h-72 w-full min-w-64 overflow-auto rounded-2xl border border-line bg-white py-2 text-left text-ink shadow-xl"
        >
          {options.length === 0 && (
            <li role="presentation" className="px-4 py-3 text-sm text-muted">
              {error || 'Không tìm thấy địa điểm'}
            </li>
          )}
          {options.map((item, index) => (
            <li
              key={item.id}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm ${index === activeIndex ? 'bg-soft' : 'hover:bg-soft'}`}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(item)}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-line/40">
                <MapPinIcon />
              </span>
              <span className="min-w-0">
                <span className="font-medium">{item.tenViTri}</span>
                <span className="text-muted">, {item.tinhThanh}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default LocationPicker
