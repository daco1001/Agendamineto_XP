-- ============================================
-- Pethealth - Appointment Scheduling Schema
-- ============================================

-- 1. USERS TABLE (extends auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('doctor', 'paciente')),
  specialty TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. AVAILABILITY TABLE (doctor weekly schedule)
CREATE TABLE IF NOT EXISTS public.availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT valid_time_range CHECK (start_time < end_time)
);

-- 3. APPOINTMENTS TABLE (with overbooking prevention)
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.users(id),
  doctor_id UUID NOT NULL REFERENCES public.users(id),
  appointment_date DATE NOT NULL,
  start_time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  -- Prevents double-booking
  CONSTRAINT unique_doctor_slot UNIQUE (doctor_id, appointment_date, start_time)
);

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Users: anyone can read, own profile update
CREATE POLICY "users_select_all" ON public.users
  FOR SELECT USING (true);

CREATE POLICY "users_insert_own" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Availability: anyone can read, doctors manage their own
CREATE POLICY "availability_select_all" ON public.availability
  FOR SELECT USING (true);

CREATE POLICY "availability_insert_doctor" ON public.availability
  FOR INSERT WITH CHECK (auth.uid() = doctor_id);

CREATE POLICY "availability_update_doctor" ON public.availability
  FOR UPDATE USING (auth.uid() = doctor_id);

CREATE POLICY "availability_delete_doctor" ON public.availability
  FOR DELETE USING (auth.uid() = doctor_id);

-- Appointments: read own, patients insert, both update
CREATE POLICY "appointments_select_own" ON public.appointments
  FOR SELECT USING (auth.uid() = patient_id OR auth.uid() = doctor_id);

CREATE POLICY "appointments_insert_patient" ON public.appointments
  FOR INSERT WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "appointments_update_own" ON public.appointments
  FOR UPDATE USING (auth.uid() = doctor_id OR auth.uid() = patient_id);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_availability_doctor ON public.availability(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_date ON public.appointments(doctor_id, appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON public.appointments(patient_id);

-- ============================================
-- TRIGGER: Notify on appointment confirmation
-- ============================================
CREATE OR REPLACE FUNCTION notify_appointment_confirmed()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'confirmed' AND (OLD.status IS NULL OR OLD.status != 'confirmed') THEN
    -- Integration point: call Edge Function via pg_net
    -- PERFORM net.http_post(
    --   'https://YOUR_PROJECT.supabase.co/functions/v1/send-confirmation',
    --   '{"Content-Type": "application/json"}',
    --   json_build_object('appointment_id', NEW.id)::text
    -- );
    RAISE LOG 'Appointment % confirmed — email notification pending', NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_appointment_confirmed
  AFTER UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION notify_appointment_confirmed();
