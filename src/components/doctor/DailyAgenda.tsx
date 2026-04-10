'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/lib/auth/AuthContext'
import { getDoctorAppointments, updateAppointmentStatus } from '@/lib/actions/supabaseActions'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import type { Appointment } from '@/lib/types'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { 
  Clock, CheckCircle2, XCircle, User, ClipboardCheck,
  ChevronLeft, ChevronRight, AlertCircle, CalendarDays 
} from 'lucide-react'
import toast from 'react-hot-toast'

export function DailyAgenda() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const dateStr = format(selectedDate, 'yyyy-MM-dd')

  const fetchAppointments = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = await getDoctorAppointments(user.id, dateStr)
      setAppointments(data)
    } catch {
      toast.error('Error al cargar las citas')
    } finally {
      setLoading(false)
    }
  }, [user, dateStr])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const handleStatusChange = async (id: string, status: 'completed' | 'cancelled') => {
    setUpdatingId(id)
    try {
      await updateAppointmentStatus(id, status)
      toast.success(status === 'completed' ? '✅ Cita marcada como atendida' : '❌ Cita cancelada')
      fetchAppointments()
    } catch {
      toast.error('Error al actualizar la cita')
    } finally {
      setUpdatingId(null)
    }
  }

  const goDate = (d: number) => {
    const nd = new Date(selectedDate)
    nd.setDate(nd.getDate() + d)
    setSelectedDate(nd)
  }

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')

  const statusConfig = {
    pending: { label: 'Pendiente', color: 'bg-amber-100 text-amber-700', icon: Clock },
    confirmed: { label: 'Confirmada', color: 'bg-mint-100 text-mint-600', icon: CheckCircle2 },
    cancelled: { label: 'Cancelada', color: 'bg-red-100 text-red-600', icon: XCircle },
    completed: { label: 'Atendida', color: 'bg-gray-100 text-gray-600', icon: ClipboardCheck },
  }

  const formatTime12h = (time: string) => {
    const [h, m] = time.split(':')
    const hour = parseInt(h)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const h12 = hour % 12 || 12
    return `${h12}:${m} ${ampm}`
  }

  return (
    <div className="space-y-6">
      {/* Date navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {isToday ? 'Agenda de Hoy' : 'Agenda'}
          </h2>
          <p className="text-text-muted text-sm capitalize mt-0.5">
            {format(selectedDate, "EEEE, d 'de' MMMM", { locale: es })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => goDate(-1)}
            className="p-2 rounded-xl hover:bg-primary-50 text-text-muted hover:text-primary-600 transition-all cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
          {!isToday && (
            <Button variant="ghost" size="sm" onClick={() => setSelectedDate(new Date())}>
              Hoy
            </Button>
          )}
          <button
            onClick={() => goDate(1)}
            className="p-2 rounded-xl hover:bg-primary-50 text-text-muted hover:text-primary-600 transition-all cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Appointments list */}
      {loading ? (
        <div className="space-y-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : appointments.length === 0 ? (
        <div className="bg-surface rounded-2xl p-12 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <CalendarDays className="w-12 h-12 text-primary-200 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-1">No hay citas</h3>
          <p className="text-text-muted text-sm">
            No tienes citas programadas para este día.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((apt, index) => {
            const config = statusConfig[apt.status as keyof typeof statusConfig] || { 
              label: apt.status || 'Desconocido', 
              color: 'bg-gray-100 text-gray-500', 
              icon: AlertCircle 
            }
            const StatusIcon = config.icon
            return (
              <div
                key={apt.id}
                className={`bg-surface rounded-2xl p-5 transition-all duration-300 animate-slide-up border border-border/50
                  ${apt.status === 'completed' ? 'opacity-60' : 'hover:shadow-md'}`}
                style={{
                  boxShadow: 'var(--shadow-sm)',
                  animationDelay: `${index * 50}ms`,
                  animationFillMode: 'backwards',
                }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {/* Time badge */}
                    <div className={`flex-shrink-0 w-20 h-20 rounded-2xl flex flex-col items-center justify-center
                      ${apt.status === 'completed'
                        ? 'bg-gradient-to-br from-gray-50 to-gray-100'
                        : 'bg-gradient-to-br from-primary-50 to-primary-100'}`}>
                      <span className={`text-lg font-bold ${apt.status === 'completed' ? 'text-gray-500' : 'text-primary-700'}`}>
                        {formatTime12h(apt.start_time).split(' ')[0]}
                      </span>
                      <span className={`text-xs font-medium ${apt.status === 'completed' ? 'text-gray-400' : 'text-primary-500'}`}>
                        {formatTime12h(apt.start_time).split(' ')[1]}
                      </span>
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <User className="w-4 h-4 text-text-muted" />
                        <span className="font-semibold text-foreground">
                          {(apt.patient as unknown as { full_name: string })?.full_name || 'Paciente'}
                        </span>
                      </div>
                      <p className="text-sm text-text-muted mb-2">
                        {(apt.patient as unknown as { email: string })?.email || ''}
                      </p>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${config.color}`}>
                        <StatusIcon size={14} />
                        {config.label}
                      </span>
                      {apt.notes && (
                        <div className="mt-2 flex items-start gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-text-muted mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-text-muted">{apt.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions — only for confirmed (active) appointments */}
                  {apt.status === 'confirmed' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        variant="secondary"
                        size="sm"
                        loading={updatingId === apt.id}
                        onClick={() => handleStatusChange(apt.id, 'completed')}
                      >
                        <ClipboardCheck size={16} />
                        <span className="hidden sm:inline">Atendida</span>
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        loading={updatingId === apt.id}
                        onClick={() => handleStatusChange(apt.id, 'cancelled')}
                      >
                        <XCircle size={16} />
                        <span className="hidden sm:inline">Cancelar</span>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Summary */}
      {!loading && appointments.length > 0 && (
        <div className="bg-gradient-to-r from-primary-50 to-mint-50 rounded-2xl p-4 flex items-center justify-around text-center">
          <div>
            <p className="text-2xl font-bold text-primary-700">{appointments.length}</p>
            <p className="text-xs text-text-muted">Total</p>
          </div>
          <div className="w-px h-8 bg-border" />
          <div>
            <p className="text-2xl font-bold text-mint-600">
              {appointments.filter(a => a.status === 'confirmed').length}
            </p>
            <p className="text-xs text-text-muted">Activas</p>
          </div>
          <div className="w-px h-8 bg-border" />
          <div>
            <p className="text-2xl font-bold text-gray-500">
              {appointments.filter(a => a.status === 'completed').length}
            </p>
            <p className="text-xs text-text-muted">Atendidas</p>
          </div>
        </div>
      )}
    </div>
  )
}
