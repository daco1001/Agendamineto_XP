'use client'

import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { DailyAgenda } from '@/components/doctor/DailyAgenda'

export default function DoctorDashboard() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Panel del Médico</h1>
          <p className="text-text-muted mt-1">Gestiona tu agenda y citas del día</p>
        </div>
        <DailyAgenda />
      </div>
    </DashboardLayout>
  )
}
