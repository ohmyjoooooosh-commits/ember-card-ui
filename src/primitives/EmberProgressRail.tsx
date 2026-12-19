import { CARD_THEMES, type CardThemeId } from '../themes/presets'

export interface EmberProgressRailProps {
  label: string
  value: number | null
  target: number
  theme?: CardThemeId
  formatValue?: (value: number) => string
  formatTarget?: (target: number) => string
  className?: string
}

function defaultFormat(n: number): string {
  if (n >= 100_000) return `${Math.round(n / 1000)}K`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return n.toLocaleString()
}

/**
 * Quiet 3px luminous filament progress bar with tabular numeric alignment and subtle ambient glow.
 */
export function EmberProgressRail({
  label,
  value,
  target,
  theme = 'firelight',
  formatValue = defaultFormat,
  formatTarget = defaultFormat,
  className = '',
}: EmberProgressRailProps) {
  const preset = CARD_THEMES[theme]
  const safeTarget = Math.max(1, target)
  const pct =
    value !== null ? Math.min(100, Math.max(2, (value / safeTarget) * 100)) : 0

  return (
    <div className={className}>
      <div className="mb-1 flex items-baseline justify-between text-[11px] tabular-nums">
        <span className="text-[#9A9086]">{label}</span>
        <span>
          <strong className="font-semibold text-[#F7F1E8]">
            {value !== null ? formatValue(value) : '—'}
          </strong>
          <span className="text-[#6E6760]"> / {formatTarget(target)}</span>
        </span>
      </div>
      <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/[0.07]">
        <div
          role="progressbar"
          aria-label={label}
          aria-valuenow={value ?? 0}
          aria-valuemin={0}
          aria-valuemax={safeTarget}
          style={{
            width: `${pct}%`,
            background: preset.railGradient,
            boxShadow: preset.railGlow,
          }}
          className="h-full rounded-full transition-all duration-500"
        />
      </div>
    </div>
  )
}
