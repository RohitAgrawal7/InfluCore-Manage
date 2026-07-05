import { cn } from '../../lib/utils'

interface LogoProps {
  size?: number
  className?: string
  rounded?: 'lg' | 'xl' | '2xl' | 'full'
}

const roundedMap = {
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
}

/**
 * InfluCore monogram — overlapping "I" + "C" on a blue→purple gradient.
 * Scales cleanly from favicon to app icon sizes.
 */
export function LogoMark({ size = 40, className, rounded = 'xl' }: LogoProps) {
  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden shadow-lg shadow-blue-500/20',
        roundedMap[rounded],
        className,
      )}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="InfluCore logo">
        <defs>
          <linearGradient id="ic-gradient" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="55%" stopColor="#6d28d9" />
            <stop offset="100%" stopColor="#9333ea" />
          </linearGradient>
          <linearGradient id="ic-sheen" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#ic-gradient)" />
        <rect width="64" height="64" rx="16" fill="url(#ic-sheen)" />
        {/* "C" arc */}
        <path
          d="M44 22.5a15 15 0 1 0 0 19"
          fill="none"
          stroke="#ffffff"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* "I" stem */}
        <rect x="22.5" y="18" width="6" height="28" rx="3" fill="#ffffff" />
      </svg>
    </div>
  )
}

export function Logo({ size = 40, showText = true, className }: LogoProps & { showText?: boolean }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <LogoMark size={size} />
      {showText && (
        <div className="leading-tight">
          <p className="font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent text-lg">
            InfluCore
          </p>
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.18em]">Admin Suite</p>
        </div>
      )}
    </div>
  )
}
