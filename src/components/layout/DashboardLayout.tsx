'use client'

import { useAuth } from '@/lib/auth/AuthContext'
import { useRouter, usePathname } from 'next/navigation'
import { Heart, Calendar, Clock, LogOut, Menu, X } from 'lucide-react'
import { useState, useEffect, type ReactNode } from 'react'

interface DashboardLayoutProps {
  children: ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, signOut, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse-soft text-center">
          <Heart className="w-10 h-10 text-primary-500 mx-auto mb-3" />
          <p className="text-text-muted text-sm">Cargando...</p>
        </div>
      </div>
    )
  }

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login')
    }
  }, [user, loading, router])

  if (!user) {
    return null
  }

  const isDoctor = user.role === 'doctor'

  const navItems = isDoctor
    ? [
        { label: 'Mi Agenda', href: '/dashboard/doctor', icon: Calendar },
        { label: 'Disponibilidad', href: '/dashboard/doctor/availability', icon: Clock },
      ]
    : [
        { label: 'Agendar Cita', href: '/dashboard/patient', icon: Calendar },
        { label: 'Mis Citas', href: '/dashboard/patient/appointments', icon: Clock },
      ]

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 bg-surface/80 backdrop-blur-xl border-b border-border">
        <div className="flex items-center justify-between px-4 h-16">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-mint-500 flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-primary-600 to-mint-500 bg-clip-text text-transparent">
              Pethealth
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl hover:bg-primary-50 text-text-muted cursor-pointer"
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/30 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-40 h-full w-72 bg-surface border-r border-border
        transition-transform duration-300 ease-out
        lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="hidden lg:flex items-center gap-3 px-6 h-20 border-b border-border">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-mint-500 flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg bg-gradient-to-r from-primary-600 to-mint-500 bg-clip-text text-transparent">
                Pethealth
              </span>
              <p className="text-[11px] text-text-muted -mt-0.5">Agendamiento de Citas</p>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-4 py-6 mt-16 lg:mt-0 space-y-1.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <button
                  key={item.href}
                  onClick={() => { router.push(item.href); setSidebarOpen(false) }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                    transition-all duration-200 cursor-pointer
                    ${isActive
                      ? 'bg-primary-50 text-primary-700 shadow-sm'
                      : 'text-text-muted hover:bg-surface-hover hover:text-foreground'}`}
                >
                  <item.icon size={20} />
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* User footer */}
          <div className="p-4 border-t border-border">
            <div className="flex items-center gap-3 px-3 py-2 mb-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-mint-400 flex items-center justify-center text-white text-sm font-bold">
                {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{user.full_name}</p>
                <p className="text-xs text-text-muted capitalize">{user.role}</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-red-500
                hover:bg-red-50 transition-all duration-200 cursor-pointer font-medium"
            >
              <LogOut size={18} />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="lg:ml-72 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
