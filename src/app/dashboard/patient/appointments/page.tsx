'use client'

import { useState, useEffect, useCallback } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { useAuth } from '@/lib/auth/AuthContext'
import { getPatientAppointments, updateAppointmentStatus } from '@/lib/actions/supabaseActions'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import type { Appointment } from '@/lib/types'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  Calendar, Clock, CheckCircle2, XCircle, AlertCircle,
  Stethoscope, CalendarDays
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function PatientAppointments() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const fetchAppointments = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = await getPatientAppointments(user.id)
      setAppointments(data)
    } catch {
      toast.error('Error al cargar las citas')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const handleCancel = async (id: string) => {
    const apt = appointments.find(a => a.id === id)
    if (apt?.status === 'completed') return

    setCancellingId(id)
    try {
      await updateAppointmentStatus(id, 'cancelled')
      toast.success('Cita cancelada')
      fetchAppointments()
    } catch {
      toast.error('Error al cancelar la cita')
    } finally {
      setCancellingId(null)
    }
  }

  const statusConfig = {
    pending: { label: 'Pendiente', color: 'bg-amber-100 text-amber-700', icon: Clock },
    confirmed: { label: 'Confirmada', color: 'bg-mint-100 text-mint-600', icon: CheckCircle2 },
    cancelled: { label: 'Cancelada', color: 'bg-red-100 text-red-600', icon: XCircle },
  }

  const formatTime12h = (time: string) => {
    const [h, m] = time.split(':')
    const hour = parseInt(h)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const h12 = hour % 12 || 12
    return `${h12}:${m} ${ampm}`
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Mis Citas</h1>
          <p className="text-text-muted mt-1">Historial y próximas citas agendadas</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : appointments.length === 0 ? (
          <div className="bg-surface rounded-2xl p-12 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <CalendarDays className="w-12 h-12 text-primary-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-1">Sin citas agendadas</h3>
            <p className="text-text-muted text-sm">
              Aún no tienes citas. ¡Agenda tu primera consulta!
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
              const isPast = new Date(apt.appointment_date + 'T23:59:59') < new Date()
              const canCancel = apt.status === 'confirmed' && !isPast

              return (
                <div
                  key={apt.id}
                  className={`
                    bg-surface rounded-2xl p-5 border border-border/50 
                    transition-all duration-300 animate-slide-up
                    ${isPast ? 'opacity-60' : 'hover:shadow-md'}
                  `}
                  style={{
                    boxShadow: 'var(--shadow-sm)',
                    animationDelay: `${index * 50}ms`,
                    animationFillMode: 'backwards',
                  }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {/* Date badge */}
                      <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-50 to-primary-100 flex flex-col items-center justify-center">
                        <span className="text-xs font-bold text-primary-500 uppercase">
                          {format(new Date(apt.appointment_date + 'T12:00:00'), 'MMM', { locale: es })}
                        </span>
                        <span className="text-xl font-bold text-primary-700">
                          {format(new Date(apt.appointment_date + 'T12:00:00'), 'd')}
                        </span>
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Stethoscope className="w-4 h-4 text-text-muted" />
                          <span className="font-semibold text-foreground">
                            {(apt.doctor as unknown as { full_name: string })?.full_name || 'Doctor'}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-text-muted mb-2">
                          <span className="flex items-center gap-1">
                            <Calendar size={14} />
                            {format(new Date(apt.appointment_date + 'T12:00:00'), "EEEE", { locale: es })}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {formatTime12h(apt.start_time)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${config.color}`}>
                            <StatusIcon size={14} />
                            {config.label}
                          </span>
                          {apt.notes && (
                            <span className="flex items-center gap-1 text-xs text-text-muted">
                              <AlertCircle size={12} />
                              {apt.notes}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {canCancel && (
                      <Button
                        variant="outline"
                        size="sm"
                        loading={cancellingId === apt.id}
                        onClick={() => handleCancel(apt.id)}
                        className="border-red-200 text-red-500 hover:bg-red-50"
                      >
                        <XCircle size={16} />
                        Cancelar
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
