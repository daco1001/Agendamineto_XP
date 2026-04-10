import { createClient } from '@/lib/supabase/client'
import type { Availability, Appointment } from '@/lib/types'

const supabase = createClient()

// ==========================================
// AVAILABILITY ACTIONS
// ==========================================

export async function getDoctorAvailability(doctorId: string): Promise<Availability[]> {
  const { data, error } = await supabase
    .from('availability')
    .select('*')
    .eq('doctor_id', doctorId)
    .eq('is_active', true)
    .order('day_of_week')
    .order('start_time')

  if (error) throw error
  return data || []
}

export async function upsertAvailability(
  doctorId: string,
  blocks: Omit<Availability, 'id' | 'doctor_id' | 'created_at'>[]
) {
  // Delete existing and re-insert
  const { error: deleteError } = await supabase
    .from('availability')
    .delete()
    .eq('doctor_id', doctorId)

  if (deleteError) throw deleteError

  if (blocks.length === 0) return

  const rows = blocks.map(b => ({
    doctor_id: doctorId,
    day_of_week: b.day_of_week,
    start_time: b.start_time,
    end_time: b.end_time,
    is_active: b.is_active,
  }))

  const { error } = await supabase.from('availability').insert(rows)
  if (error) throw error
}

export async function deleteAvailabilityBlock(blockId: string) {
  const { error } = await supabase
    .from('availability')
    .delete()
    .eq('id', blockId)
  if (error) throw error
}

// ==========================================
// APPOINTMENT ACTIONS
// ==========================================

export async function getAvailableSlots(
  doctorId: string,
  date: string // YYYY-MM-DD
): Promise<string[]> {
  // Get the day of week for the selected date
  const dayOfWeek = new Date(date + 'T12:00:00').getDay()

  // Get doctor availability for that day
  const { data: availability } = await supabase
    .from('availability')
    .select('*')
    .eq('doctor_id', doctorId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true)

  if (!availability || availability.length === 0) return []

  // Get existing appointments for that date  
  const { data: appointments } = await supabase
    .from('appointments')
    .select('start_time')
    .eq('doctor_id', doctorId)
    .eq('appointment_date', date)
    .neq('status', 'cancelled')

  const bookedTimes = new Set(
    (appointments || []).map(a => a.start_time.substring(0, 5))
  )

  // Check if the selected date is today — filter past hours
  const now = new Date()
  const todayStr = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}`
  const isToday = date === todayStr
  const currentMinutes = now.getHours() * 60 + now.getMinutes()

  // Generate 30-min slots STRICTLY from doctor availability blocks
  const slots: string[] = []
  for (const block of availability) {
    const [startH, startM] = block.start_time.split(':').map(Number)
    const [endH, endM] = block.end_time.split(':').map(Number)
    const startMinutes = startH * 60 + startM
    const endMinutes = endH * 60 + endM

    for (let m = startMinutes; m < endMinutes; m += 30) {
      // If today, skip slots whose time has already passed
      if (isToday && m <= currentMinutes) continue

      const h = Math.floor(m / 60)
      const min = m % 60
      const timeStr = `${h.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`
      if (!bookedTimes.has(timeStr)) {
        slots.push(timeStr)
      }
    }
  }

  return slots.sort()
}

export async function createAppointment(
  patientId: string,
  doctorId: string,
  date: string,
  startTime: string,
  notes?: string
): Promise<Appointment> {
  // ============================================
  // VALIDATION 1: No booking in the past
  // ============================================
  const now = new Date()
  const appointmentDateTime = new Date(`${date}T${startTime}:00`)
  if (appointmentDateTime <= now) {
    throw new Error('PAST_DATE')
  }

  // ============================================
  // VALIDATION 2: Verify doctor has availability for this day/time
  // ============================================
  const dayOfWeek = new Date(date + 'T12:00:00').getDay()
  const { data: availability } = await supabase
    .from('availability')
    .select('*')
    .eq('doctor_id', doctorId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true)

  if (!availability || availability.length === 0) {
    throw new Error('NO_AVAILABILITY')
  }

  // Check that the selected time falls within at least one availability block
  const [slotH, slotM] = startTime.split(':').map(Number)
  const slotMinutes = slotH * 60 + slotM

  const isWithinBlock = availability.some(block => {
    const [bStartH, bStartM] = block.start_time.split(':').map(Number)
    const [bEndH, bEndM] = block.end_time.split(':').map(Number)
    const blockStart = bStartH * 60 + bStartM
    const blockEnd = bEndH * 60 + bEndM
    return slotMinutes >= blockStart && slotMinutes < blockEnd
  })

  if (!isWithinBlock) {
    throw new Error('OUTSIDE_AVAILABILITY')
  }

  // ============================================
  // INSERT (with overbooking constraint from DB)
  // ============================================
  const { data, error } = await supabase
    .from('appointments')
    .insert({
      patient_id: patientId,
      doctor_id: doctorId,
      appointment_date: date,
      start_time: startTime + ':00',
      status: 'confirmed',
      notes,
    })
    .select()
    .single()

  if (error) {
    if (error.code === '23505') { // unique constraint violation
      throw new Error('OVERBOOKING')
    }
    throw error
  }

  return data as Appointment
}

export async function getDoctorAppointments(
  doctorId: string,
  date: string
): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select(`
      *,
      patient:patient_id(id, full_name, email)
    `)
    .eq('doctor_id', doctorId)
    .eq('appointment_date', date)
    .neq('status', 'cancelled')
    .order('start_time')

  if (error) throw error
  return (data || []) as Appointment[]
}

export async function getPatientAppointments(patientId: string): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select(`
      *,
      doctor:doctor_id(id, full_name, email, specialty)
    `)
    .eq('patient_id', patientId)
    .order('appointment_date', { ascending: false })
    .order('start_time', { ascending: false })

  if (error) throw error
  return (data || []) as Appointment[]
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status: 'confirmed' | 'cancelled' | 'completed'
) {
  const { error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', appointmentId)

  if (error) throw error
}

export async function getDoctors() {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('role', 'doctor')
    .order('full_name')

  if (error) throw error
  return data || []
}
