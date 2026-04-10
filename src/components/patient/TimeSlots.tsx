'use client'

import { Clock } from 'lucide-react'
import { Skeleton } from '@/components/ui/Skeleton'

interface TimeSlotsProps {
  slots: string[]
  loading: boolean
  selectedSlot: string | null
  onSlotSelect: (slot: string) => void
}

export function TimeSlots({ slots, loading, selectedSlot, onSlotSelect }: TimeSlotsProps) {
  const formatTime12h = (time: string) => {
    const [h, m] = time.split(':')
    const hour = parseInt(h)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const h12 = hour % 12 || 12
    return `${h12}:${m} ${ampm}`
  }

  if (loading) {
    return (
      <div className="bg-surface rounded-2xl p-6" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <Skeleton className="h-5 w-40 mb-4" />
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  if (slots.length === 0) {
    return (
      <div className="bg-surface rounded-2xl p-8 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <Clock className="w-10 h-10 text-primary-200 mx-auto mb-3" />
        <h4 className="font-semibold text-foreground mb-1">Sin horarios disponibles</h4>
        <p className="text-text-muted text-sm">
          No hay horas disponibles para este día. Intenta con otro día.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-surface rounded-2xl p-5 sm:p-6" style={{ boxShadow: 'var(--shadow-sm)' }}>
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-5 h-5 text-primary-500" />
        <h4 className="font-semibold text-foreground">
          Horarios Disponibles
        </h4>
        <span className="ml-auto text-xs text-text-muted bg-primary-50 px-2 py-1 rounded-full">
          {slots.length} disponible{slots.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {slots.map((slot, index) => (
          <button
            key={slot}
            onClick={() => onSlotSelect(slot)}
            className={`
              px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 
              cursor-pointer animate-scale-in
              ${selectedSlot === slot
                ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/25 scale-105'
                : 'bg-primary-50/60 text-primary-700 hover:bg-primary-100 hover:shadow-sm border border-primary-100'
              }
            `}
            style={{
              animationDelay: `${index * 30}ms`,
              animationFillMode: 'backwards',
            }}
          >
            {formatTime12h(slot)}
          </button>
        ))}
      </div>
    </div>
  )
}
