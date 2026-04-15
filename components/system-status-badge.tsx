'use client'

import { WifiOff } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { useSystemStatus } from '@/hooks/use-system-status'
import { cn } from '@/lib/utils'

export function SystemStatusBadge() {
  const { status, label } = useSystemStatus()

  const variant =
    status === 'online'
      ? 'secondary'
      : status === 'degraded'
        ? 'outline'
        : 'destructive'

  return (
    <Badge
      variant={variant}
      className={cn(
        status === 'degraded' &&
          'border-amber-500/50 text-amber-600 dark:text-amber-400',
      )}
    >
      {status === 'online' && (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 motion-safe:animate-pulse motion-reduce:animate-none"
          aria-hidden
        />
      )}
      {status === 'degraded' && (
        <span
          className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-amber-500"
          aria-hidden
        />
      )}
      {status === 'offline' && (
        <WifiOff className="h-3 w-3 shrink-0" aria-hidden />
      )}
      {label}
    </Badge>
  )
}
