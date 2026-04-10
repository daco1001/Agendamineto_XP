'use client'

import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { AvailabilityEditor } from '@/components/doctor/AvailabilityEditor'

export default function AvailabilityPage() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Configurar Disponibilidad</h1>
          <p className="text-text-muted mt-1">Define los horarios en los que atiendes consultas</p>
        </div>
        <AvailabilityEditor />
      </div>
    </DashboardLayout>
  )
}
