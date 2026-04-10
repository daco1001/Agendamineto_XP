'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth/AuthContext'
import { Button } from '@/components/ui/Button'
import { Heart, Mail, Lock, User, Stethoscope, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

type Mode = 'login' | 'register'

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<'doctor' | 'paciente'>('paciente')
  const [specialty, setSpecialty] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const { signIn, signUp } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password)
        if (error) {
          toast.error(error)
        } else {
          toast.success('¡Bienvenido de vuelta!')
          router.push('/')
        }
      } else {
        if (!fullName.trim()) {
          toast.error('Por favor ingresa tu nombre completo')
          setLoading(false)
          return
        }
        const { error } = await signUp(email, password, fullName, role, specialty)
        if (error) {
          toast.error(error)
        } else {
          toast.success('¡Cuenta creada exitosamente!')
          router.push('/')
        }
      }
    } catch {
      toast.error('Ocurrió un error inesperado')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-mint-400/10 blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-primary-400/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/3 w-48 h-48 rounded-full bg-mint-300/5 blur-2xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-16">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-sm mb-8">
            <Heart className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4 leading-tight">
            Pethealth
          </h1>
          <p className="text-xl text-primary-200 mb-8 leading-relaxed max-w-md">
            Gestión moderna de citas veterinarias. Cuida a tus mascotas con la mejor atención profesional.
          </p>
          <div className="space-y-4">
            {[
              'Agenda citas en segundos',
              'Gestión de horarios en tiempo real',
              'Recordatorios automáticos',
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 text-primary-100">
                <div className="w-2 h-2 rounded-full bg-mint-400" />
                <span className="text-base">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-16 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-mint-500">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-mint-500 bg-clip-text text-transparent">
              Pethealth
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">
              {mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
            </h2>
            <p className="text-text-muted">
              {mode === 'login'
                ? 'Ingresa tus credenciales para continuar'
                : 'Completa tus datos para registrarte'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'register' && (
              <>
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Nombre Completo</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Dr. Juan Pérez"
                      className="w-full pl-12 pr-4 py-3 rounded-xl bg-surface border border-border
                        focus:border-primary-400 focus:ring-4 focus:ring-primary-100 outline-none
                        transition-all duration-200 text-foreground placeholder:text-text-muted/50"
                      required
                    />
                  </div>
                </div>

                {/* Role Selector */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Rol</label>
                  <div className="grid grid-cols-2 gap-3">
                    {([
                      { value: 'paciente' as const, label: 'Paciente', icon: User },
                      { value: 'doctor' as const, label: 'Doctor', icon: Stethoscope },
                    ]).map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRole(value)}
                        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border-2 transition-all duration-200 cursor-pointer
                          ${role === value
                            ? 'border-primary-500 bg-primary-50 text-primary-700'
                            : 'border-border bg-surface text-text-muted hover:border-primary-200'}`}
                      >
                        <Icon size={18} />
                        <span className="font-medium text-sm">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Specialty (doctor only) */}
                {role === 'doctor' && (
                  <div className="space-y-1.5 animate-slide-down">
                    <label className="text-sm font-medium text-foreground">Especialidad</label>
                    <div className="relative">
                      <Stethoscope className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                      <input
                        type="text"
                        value={specialty}
                        onChange={(e) => setSpecialty(e.target.value)}
                        placeholder="Veterinaria General"
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-surface border border-border
                          focus:border-primary-400 focus:ring-4 focus:ring-primary-100 outline-none
                          transition-all duration-200 text-foreground placeholder:text-text-muted/50"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Correo Electrónico</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-surface border border-border
                    focus:border-primary-400 focus:ring-4 focus:ring-primary-100 outline-none
                    transition-all duration-200 text-foreground placeholder:text-text-muted/50"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Contraseña</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-3 rounded-xl bg-surface border border-border
                    focus:border-primary-400 focus:ring-4 focus:ring-primary-100 outline-none
                    transition-all duration-200 text-foreground placeholder:text-text-muted/50"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <Button type="submit" loading={loading} className="w-full" size="lg">
              {mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium cursor-pointer transition-colors"
            >
              {mode === 'login' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
