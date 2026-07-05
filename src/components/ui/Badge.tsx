import { cn, statusColors } from '../../lib/utils'

interface BadgeProps {
  status: string
  className?: string
}

export function Badge({ status, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset capitalize',
        statusColors[status] ?? 'bg-slate-100 text-slate-600 ring-slate-500/20',
        className,
      )}
    >
      {status}
    </span>
  )
}
