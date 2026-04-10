'use client'

import { useState, useMemo } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isBefore,
  startOfDay,
} from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface CalendarProps {
  selectedDate: Date | null
  onDateSelect: (date: Date) => void
  availableDays?: number[] // day_of_week values where doctor has availability
}

export function Calendar({ selectedDate, onDateSelect, availableDays = [] }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const today = startOfDay(new Date())

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 })
    const daysArr: Date[] = []
    let day = start
    while (day <= end) {
      daysArr.push(day)
      day = addDays(day, 1)
    }
    return daysArr
  }, [currentMonth])

  const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

  // Convert JS day (0=Sun) to our week (Mon=1..Sun=7) mapping
  const isAvailableDay = (date: Date) => {
    if (isBefore(date, today)) return false
    const jsDay = date.getDay() // 0=Sun, 1=Mon, ...
    return availableDays.length === 0 || availableDays.includes(jsDay)
  }

  return (
    <div className="bg-surface rounded-2xl p-5 sm:p-6" style={{ boxShadow: 'var(--shadow-md)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-2 rounded-xl hover:bg-primary-50 text-text-muted hover:text-primary-600 transition-all cursor-pointer"
        >
          <ChevronLeft size={20} />
        </button>
        <h3 className="text-lg font-semibold text-foreground capitalize">
          {format(currentMonth, 'MMMM yyyy', { locale: es })}
        </h3>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-2 rounded-xl hover:bg-primary-50 text-text-muted hover:text-primary-600 transition-all cursor-pointer"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Week days header */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div key={day} className="text-center text-xs font-semibold text-text-muted py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, i) => {
          const isCurrentMonth = isSameMonth(day, currentMonth)
          const isSelected = selectedDate && isSameDay(day, selectedDate)
          const isToday = isSameDay(day, today)
          const isPast = isBefore(day, today)
          const available = isAvailableDay(day)

          return (
            <button
              key={i}
              onClick={() => available && isCurrentMonth && onDateSelect(day)}
              disabled={!available || !isCurrentMonth}
              className={`
                relative h-11 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer
                ${!isCurrentMonth ? 'text-text-muted/30 cursor-default' : ''}
                ${isPast ? 'text-text-muted/40 cursor-not-allowed' : ''}
                ${!isPast && isCurrentMonth && available && !isSelected
                  ? 'text-foreground hover:bg-primary-50 hover:text-primary-700'
                  : ''}
                ${!isPast && isCurrentMonth && !available && !isSelected
                  ? 'text-text-muted/50 cursor-not-allowed'
                  : ''}
                ${isSelected
                  ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/25 scale-105'
                  : ''}
                ${isToday && !isSelected
                  ? 'ring-2 ring-mint-400 ring-offset-2'
                  : ''}
              `}
            >
              {format(day, 'd')}
              {isToday && !isSelected && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-mint-500" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
