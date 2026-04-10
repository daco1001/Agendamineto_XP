'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/lib/auth/AuthContext'
import { createAppointment } from '@/lib/actions/supabaseActions'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Calendar, Clock, FileText, User, CheckCircle, Mail } from 'lucide-react'
import type { User as UserType } from '@/lib/types'
import toast from 'react-hot-toast'

interface BookingModalProps {
  isOpen: boolean
  onClose: () => void
  doctor: UserType
  date: Date
  timeSlot: string
  onSuccess: () => void
}

export function BookingModal({ isOpen, onClose, doctor, date, timeSlot, onSuccess }: BookingModalProps) {
  const { user } = useAuth()
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const formatTime12h = (time: string) => {
    const [h, m] = time.split(':')
    const hour = parseInt(h)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const h12 = hour % 12 || 12
    return `${h12}:${m} ${ampm}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    try {
      await createAppointment(
        user.id,
        doctor.id,
        format(date, 'yyyy-MM-dd'),
        timeSlot,
        notes || undefined
      )
      setSuccess(true)
      toast.success('🎉 ¡Cita confirmada exitosamente!')
      
      // Simulate email notification
      setTimeout(() => {
        toast.success('📧 Correo de confirmación enviado', { duration: 5000 })
      }, 1500)

      setTimeout(() => {
        setSuccess(false)
        setNotes('')
        onSuccess()
        onClose()
      }, 2500)
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      if (msg === 'OVERBOOKING') {
        toast.error('⚠️ Este horario ya fue reservado por otro paciente. Selecciona otra hora.', { duration: 5000 })
      } else if (msg === 'PAST_DATE') {
        toast.error('🕐 No puedes agendar citas en el pasado. Selecciona una fecha/hora futura.', { duration: 5000 })
      } else if (msg === 'NO_AVAILABILITY') {
        toast.error('📅 El doctor no tiene disponibilidad configurada para este día.', { duration: 5000 })
      } else if (msg === 'OUTSIDE_AVAILABILITY') {
        toast.error('🚫 La hora seleccionada está fuera del horario del doctor.', { duration: 5000 })
      } else {
        toast.error('Error al reservar la cita. Intenta nuevamente.')
      }
      onClose()
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="¡Cita Reservada!">
        <div className="text-center py-6 animate-scale-in">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-mint-100 to-mint-200 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-mint-600" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">¡Cita Confirmada!</h3>
          <p className="text-text-muted text-sm mb-4">
            Tu cita ha sido confirmada automáticamente
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-mint-50 text-mint-700 text-sm animate-slide-up">
            <Mail size={16} />
            Enviando correo de confirmación...
          </div>
        </div>
      </Modal>
    )
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirmar Cita">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-primary-50/60 rounded-xl p-4 border border-primary-100">
            <div className="flex items-center gap-2 text-primary-600 mb-1">
              <User size={16} />
              <span className="text-xs font-semibold uppercase tracking-wide">Doctor</span>
            </div>
            <p className="font-semibold text-foreground">{doctor.full_name}</p>
            {doctor.specialty && (
              <p className="text-xs text-text-muted">{doctor.specialty}</p>
            )}
          </div>

          <div className="bg-mint-50/60 rounded-xl p-4 border border-mint-100">
            <div className="flex items-center gap-2 text-mint-600 mb-1">
              <Calendar size={16} />
              <span className="text-xs font-semibold uppercase tracking-wide">Fecha</span>
            </div>
            <p className="font-semibold text-foreground capitalize">
              {format(date, "EEEE d 'de' MMMM", { locale: es })}
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary-50 to-mint-50 rounded-xl p-4 border border-primary-100">
          <div className="flex items-center gap-2 text-primary-600 mb-1">
            <Clock size={16} />
            <span className="text-xs font-semibold uppercase tracking-wide">Hora</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{formatTime12h(timeSlot)}</p>
        </div>

        {/* Patient info */}
        <div className="bg-surface-hover rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 text-text-muted mb-1">
            <User size={16} />
            <span className="text-xs font-semibold uppercase tracking-wide">Paciente</span>
          </div>
          <p className="font-semibold text-foreground">{user?.full_name}</p>
          <p className="text-xs text-text-muted">{user?.email}</p>
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <FileText size={16} className="text-text-muted" />
            Notas (opcional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe los síntomas o motivo de la consulta..."
            rows={3}
            className="w-full px-4 py-3 rounded-xl bg-surface border border-border
              focus:border-primary-400 focus:ring-4 focus:ring-primary-100 outline-none
              transition-all duration-200 text-foreground placeholder:text-text-muted/50
              text-sm resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
            Cancelar
          </Button>
          <Button type="submit" loading={loading} className="flex-1">
            Confirmar Cita
          </Button>
        </div>
      </form>
    </Modal>
  )
}
