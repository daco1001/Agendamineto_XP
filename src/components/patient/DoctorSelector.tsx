'use client'

import { Skeleton } from '@/components/ui/Skeleton'
import type { User } from '@/lib/types'
import { Stethoscope, ChevronRight } from 'lucide-react'

interface DoctorSelectorProps {
  doctors: User[]
  loading: boolean
  selectedDoctor: User | null
  onSelectDoctor: (doctor: User) => void
}

export function DoctorSelector({ doctors, loading, selectedDoctor, onSelectDoctor }: DoctorSelectorProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-5 w-40 mb-1" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-2xl" />
        ))}
      </div>
    )
  }

  if (doctors.length === 0) {
    return (
      <div className="bg-surface rounded-2xl p-8 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <Stethoscope className="w-10 h-10 text-primary-200 mx-auto mb-3" />
        <h4 className="font-semibold text-foreground mb-1">Sin doctores disponibles</h4>
        <p className="text-text-muted text-sm">No hay doctores registrados en este momento.</p>
      </div>
    )
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wide mb-3">
        Selecciona un Doctor
      </h3>
      <div className="space-y-2">
        {doctors.map((doctor, index) => {
          const isSelected = selectedDoctor?.id === doctor.id
          return (
            <button
              key={doctor.id}
              onClick={() => onSelectDoctor(doctor)}
              className={`
                w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 
                cursor-pointer text-left animate-slide-up
                ${isSelected
                  ? 'bg-gradient-to-r from-primary-50 to-mint-50 border-2 border-primary-300 shadow-md'
                  : 'bg-surface hover:bg-surface-hover border border-border/50 hover:border-primary-200 hover:shadow-sm'
                }
              `}
              style={{
                boxShadow: isSelected ? undefined : 'var(--shadow-sm)',
                animationDelay: `${index * 50}ms`,
                animationFillMode: 'backwards',
              }}
            >
              <div className={`
                w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-bold flex-shrink-0
                ${isSelected
                  ? 'bg-gradient-to-br from-primary-500 to-primary-600'
                  : 'bg-gradient-to-br from-primary-300 to-primary-400'
                }
              `}>
                {doctor.full_name?.charAt(0)?.toUpperCase() || 'D'}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-semibold truncate ${isSelected ? 'text-primary-700' : 'text-foreground'}`}>
                  {doctor.full_name}
                </p>
                {doctor.specialty && (
                  <p className="text-sm text-text-muted flex items-center gap-1.5 mt-0.5">
                    <Stethoscope size={14} />
                    {doctor.specialty}
                  </p>
                )}
              </div>
              <ChevronRight size={18} className={isSelected ? 'text-primary-500' : 'text-text-muted/40'} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
