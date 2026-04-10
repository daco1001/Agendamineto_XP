export type UserRole = 'doctor' | 'paciente'

export interface User {
  id: string
  full_name: string
  email: string
  role: UserRole
  specialty?: string
  avatar_url?: string
  created_at: string
}

export interface Availability {
  id: string
  doctor_id: string
  day_of_week: number // 0=Sun, 1=Mon, ..., 6=Sat
  start_time: string  // "HH:MM:SS"
  end_time: string    // "HH:MM:SS"
  is_active: boolean
  created_at: string
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'

export interface Appointment {
  id: string
  patient_id: string
  doctor_id: string
  appointment_date: string // "YYYY-MM-DD"
  start_time: string       // "HH:MM:SS"
  status: AppointmentStatus
  notes?: string
  created_at: string
  // Joined fields
  patient?: User
  doctor?: User
}

export interface TimeSlot {
  time: string  // "HH:MM"
  available: boolean
}

export const DAY_NAMES = [
  'Domingo', 'Lunes', 'Martes', 'Miércoles',
  'Jueves', 'Viernes', 'Sábado'
] as const

export const DAY_NAMES_SHORT = [
  'Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'
] as const
