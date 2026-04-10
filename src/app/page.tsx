'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth/AuthContext'
import { Heart } from 'lucide-react'

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'doctor') {
        router.replace('/dashboard/doctor')
      } else {
        router.replace('/dashboard/patient')
      }
    } else if (!loading && !user) {
      router.replace('/login')
    }
  }, [user, loading, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center animate-pulse-soft">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-mint-500 mb-4">
          <Heart className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-mint-500 bg-clip-text text-transparent">
          Pethealth
        </h1>
        <p className="text-text-muted text-sm mt-2">Cargando...</p>
      </div>
    </div>
  )
}
