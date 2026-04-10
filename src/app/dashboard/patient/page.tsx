'use client'

import { useState, useEffect, useCallback } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { DoctorSelector } from '@/components/patient/DoctorSelector'
import { Calendar } from '@/components/patient/Calendar'
import { TimeSlots } from '@/components/patient/TimeSlots'
import { BookingModal } from '@/components/patient/BookingModal'
import {
  getDoctors,
  getDoctorAvailability,
  getAvailableSlots,
} from '@/lib/actions/supabaseActions'
import type { User } from '@/lib/types'
import { format } from 'date-fns'
import { CalendarDays } from 'lucide-react'

export default function PatientDashboard() {
  const [doctors, setDoctors] = useState<User[]>([])
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [selectedDoctor, setSelectedDoctor] = useState<User | null>(null)
  const [availableDays, setAvailableDays] = useState<number[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [slots, setSlots] = useState<string[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [showBooking, setShowBooking] = useState(false)

  // Load doctors
  useEffect(() => {
    const load = async () => {
      setLoadingDoctors(true)
      try {
        const data = await getDoctors()
        setDoctors(data)
      } catch {
        // handled
      } finally {
        setLoadingDoctors(false)
      }
    }
    load()
  }, [])

  // Load doctor availability when selected
  useEffect(() => {
    if (!selectedDoctor) return
    const load = async () => {
      try {
        const avail = await getDoctorAvailability(selectedDoctor.id)
        const days = [...new Set(avail.map(a => a.day_of_week))]
        setAvailableDays(days)
      } catch {
        // handled
      }
    }
    load()
    setSelectedDate(null)
    setSlots([])
    setSelectedSlot(null)
  }, [selectedDoctor])

  // Load slots when date selected
  const fetchSlots = useCallback(async () => {
    if (!selectedDoctor || !selectedDate) return
    setLoadingSlots(true)
    setSelectedSlot(null)
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd')
      const data = await getAvailableSlots(selectedDoctor.id, dateStr)
      setSlots(data)
    } catch {
      // handled
    } finally {
      setLoadingSlots(false)
    }
  }, [selectedDoctor, selectedDate])

  useEffect(() => {
    fetchSlots()
  }, [fetchSlots])

  const handleSlotSelect = (slot: string) => {
    setSelectedSlot(slot)
    setShowBooking(true)
  }

  const handleBookingSuccess = () => {
    setSelectedSlot(null)
    fetchSlots() // Refresh slots
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Agendar Cita</h1>
          <p className="text-text-muted mt-1">Selecciona un doctor, fecha y hora para tu consulta</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Doctor selector */}
          <div className="lg:col-span-4">
            <DoctorSelector
              doctors={doctors}
              loading={loadingDoctors}
              selectedDoctor={selectedDoctor}
              onSelectDoctor={setSelectedDoctor}
            />
          </div>

          {/* Right: Calendar + Slots */}
          <div className="lg:col-span-8 space-y-6">
            {selectedDoctor ? (
              <>
                <Calendar
                  selectedDate={selectedDate}
                  onDateSelect={setSelectedDate}
                  availableDays={availableDays}
                />

                {selectedDate && (
                  <div className="animate-slide-up">
                    <TimeSlots
                      slots={slots}
                      loading={loadingSlots}
                      selectedSlot={selectedSlot}
                      onSlotSelect={handleSlotSelect}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="bg-surface rounded-2xl p-12 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
                <CalendarDays className="w-16 h-16 text-primary-100 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-1">
                  Selecciona un Doctor
                </h3>
                <p className="text-text-muted text-sm">
                  Elige un profesional de la lista para ver su disponibilidad
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Booking Modal */}
        {selectedDoctor && selectedDate && selectedSlot && (
          <BookingModal
            isOpen={showBooking}
            onClose={() => { setShowBooking(false); setSelectedSlot(null) }}
            doctor={selectedDoctor}
            date={selectedDate}
            timeSlot={selectedSlot}
            onSuccess={handleBookingSuccess}
          />
        )}
      </div>
    </DashboardLayout>
  )
}
