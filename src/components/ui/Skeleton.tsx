'use client'

interface SkeletonProps {
  className?: string
  count?: number
}

export function Skeleton({ className = '', count = 1 }: SkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`skeleton ${className}`} />
      ))}
    </>
  )
}

export function CardSkeleton() {
  return (
    <div className="bg-surface rounded-2xl p-6 space-y-4" style={{ boxShadow: 'var(--shadow-sm)' }}>
      <div className="flex items-center gap-3">
        <div className="skeleton w-10 h-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-3 w-1/2" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-5/6" />
      </div>
    </div>
  )
}

export function CalendarSkeleton() {
  return (
    <div className="bg-surface rounded-2xl p-6" style={{ boxShadow: 'var(--shadow-sm)' }}>
      <div className="skeleton h-8 w-48 mx-auto mb-6" />
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="skeleton h-4 w-full" />
        ))}
        {Array.from({ length: 35 }).map((_, i) => (
          <div key={i} className="skeleton h-10 w-full rounded-lg" />
        ))}
      </div>
    </div>
  )
}
