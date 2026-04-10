// Supabase Edge Function Skeleton: send-confirmation
// Deploy with: supabase functions deploy send-confirmation
//
// This function is triggered when an appointment status changes to 'confirmed'.
// It sends a confirmation email using Resend (or SendGrid).
//
// Environment variables to configure in Supabase Dashboard:
// - RESEND_API_KEY: Your Resend API key
// - FROM_EMAIL: Sender email address

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface AppointmentPayload {
  appointment_id: string
}

Deno.serve(async (req) => {
  try {
    const { appointment_id } = (await req.json()) as AppointmentPayload

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Fetch appointment with patient and doctor info
    const { data: appointment, error } = await supabase
      .from('appointments')
      .select(`
        *,
        patient:patient_id(full_name, email),
        doctor:doctor_id(full_name, specialty)
      `)
      .eq('id', appointment_id)
      .single()

    if (error || !appointment) {
      return new Response(JSON.stringify({ error: 'Appointment not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // --- RESEND INTEGRATION (uncomment and configure) ---
    // const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')!
    // const FROM_EMAIL = Deno.env.get('FROM_EMAIL') || 'noreply@pethealth.com'
    //
    // const emailResponse = await fetch('https://api.resend.com/emails', {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'Authorization': `Bearer ${RESEND_API_KEY}`,
    //   },
    //   body: JSON.stringify({
    //     from: FROM_EMAIL,
    //     to: appointment.patient.email,
    //     subject: '✅ Cita Confirmada - Pethealth',
    //     html: `
    //       <h2>¡Tu cita ha sido confirmada!</h2>
    //       <p><strong>Doctor:</strong> ${appointment.doctor.full_name}</p>
    //       <p><strong>Especialidad:</strong> ${appointment.doctor.specialty || 'General'}</p>
    //       <p><strong>Fecha:</strong> ${appointment.appointment_date}</p>
    //       <p><strong>Hora:</strong> ${appointment.start_time}</p>
    //       <p>Recuerda llegar 10 minutos antes de tu cita.</p>
    //       <br>
    //       <p>— Equipo Pethealth 🐾</p>
    //     `,
    //   }),
    // })
    //
    // if (!emailResponse.ok) {
    //   console.error('Failed to send email:', await emailResponse.text())
    // }

    console.log(`Confirmation email would be sent for appointment ${appointment_id}`)

    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})
