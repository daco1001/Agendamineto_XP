'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/lib/auth/AuthContext'
import { getDoctorAvailability, upsertAvailability } from '@/lib/actions/supabaseActions'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { DAY_NAMES } from '@/lib/types'
import { Plus, Trash2, Clock, Save } from 'lucide-react'
import toast from 'react-hot-toast'

interface AvailBlock {
  day_of_week: number
  start_time: string
  end_time: string
  is_active: boolean
}

export function AvailabilityEditor() {
  const { user } = useAuth()
  const [blocks, setBlocks] = useState<AvailBlock[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const fetchAvailability = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = await getDoctorAvailability(user.id)
      setBlocks(data.map(d => ({
        day_of_week: d.day_of_week,
        start_time: d.start_time.substring(0, 5),
        end_time: d.end_time.substring(0, 5),
        is_active: d.is_active,
      })))
    } catch {
      toast.error('Error al cargar la disponibilidad')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => { fetchAvailability() }, [fetchAvailability])

  const addBlock = () => {
    setBlocks(prev => [...prev, {
      day_of_week: 1,
      start_time: '08:00',
      end_time: '12:00',
      is_active: true,
    }])
  }

  const removeBlock = (index: number) => {
    setBlocks(prev => prev.filter((_, i) => i !== index))
  }

  const updateBlock = (index: number, field: keyof AvailBlock, value: string | number | boolean) => {
    setBlocks(prev => prev.map((b, i) => i === index ? { ...b, [field]: value } : b))
  }

  const handleSave = async () => {
    if (!user) return

    // Validate times
    for (const block of blocks) {
      if (block.start_time >= block.end_time) {
        toast.error('La hora de inicio debe ser menor a la hora de fin')
        return
      }
    }

    setSaving(true)
    try {
      await upsertAvailability(user.id, blocks.map(b => ({
        ...b,
        start_time: b.start_time + ':00',
        end_time: b.end_time + ':00',
      })))
      toast.success('✅ Horario actualizado correctamente')
    } catch {
      toast.error('Error al guardar el horario')
    } finally {
      setSaving(false)
    }
  }

  const addQuickWeekday = () => {
    const weekdayBlocks: AvailBlock[] = [1, 2, 3, 4, 5].map(day => ({
      day_of_week: day,
      start_time: '08:00',
      end_time: '12:00',
      is_active: true,
    }))
    setBlocks(prev => [...prev, ...weekdayBlocks])
    toast.success('Bloques de Lunes a Viernes agregados')
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">Disponibilidad</h2>
          <p className="text-text-muted text-sm mt-0.5">
            Define tus bloques de horario semanal para recibir citas
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={addQuickWeekday}>
            <Clock size={16} />
            L-V, 8-12
          </Button>
          <Button variant="outline" size="sm" onClick={addBlock}>
            <Plus size={16} />
            Agregar
          </Button>
        </div>
      </div>

      {/* Blocks */}
      {blocks.length === 0 ? (
        <div className="bg-surface rounded-2xl p-12 text-center border-2 border-dashed border-border">
          <Clock className="w-12 h-12 text-primary-200 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-1">Sin horarios definidos</h3>
          <p className="text-text-muted text-sm mb-4">
            Agrega bloques de disponibilidad para que los pacientes puedan agendar citas
          </p>
          <Button onClick={addBlock}>
            <Plus size={16} />
            Agregar Bloque
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {blocks.map((block, index) => (
            <div
              key={index}
              className="bg-surface rounded-2xl p-4 sm:p-5 border border-border/50 hover:shadow-md transition-all duration-300 animate-slide-up"
              style={{
                boxShadow: 'var(--shadow-sm)',
                animationDelay: `${index * 30}ms`,
                animationFillMode: 'backwards',
              }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                {/* Day selector */}
                <select
                  value={block.day_of_week}
                  onChange={(e) => updateBlock(index, 'day_of_week', parseInt(e.target.value))}
                  className="px-3 py-2.5 rounded-xl bg-primary-50 border border-primary-200 text-primary-700 
                    text-sm font-medium cursor-pointer focus:ring-2 focus:ring-primary-300 outline-none
                    min-w-[140px]"
                >
                  {DAY_NAMES.map((name, i) => (
                    <option key={i} value={i}>{name}</option>
                  ))}
                </select>

                {/* Time inputs */}
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="time"
                    value={block.start_time}
                    onChange={(e) => updateBlock(index, 'start_time', e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-surface border border-border text-sm
                      focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none
                      transition-all min-w-[120px]"
                  />
                  <span className="text-text-muted text-sm font-medium">a</span>
                  <input
                    type="time"
                    value={block.end_time}
                    onChange={(e) => updateBlock(index, 'end_time', e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-surface border border-border text-sm
                      focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none
                      transition-all min-w-[120px]"
                  />
                </div>

                {/* Toggle & Delete */}
                <div className="flex items-center gap-3">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={block.is_active}
                      onChange={(e) => updateBlock(index, 'is_active', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-gray-200 rounded-full peer peer-checked:bg-mint-500 
                      transition-all duration-200 after:content-[''] after:absolute after:top-0.5 
                      after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 
                      after:transition-all peer-checked:after:translate-x-full after:shadow-sm" />
                  </label>
                  <button
                    onClick={() => removeBlock(index)}
                    className="p-2 rounded-xl text-red-400 hover:bg-red-50 hover:text-red-500 transition-all cursor-pointer"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Save button */}
      {blocks.length > 0 && (
        <div className="flex justify-end pt-2">
          <Button onClick={handleSave} loading={saving} size="lg">
            <Save size={18} />
            Guardar Horario
          </Button>
        </div>
      )}
    </div>
  )
}
