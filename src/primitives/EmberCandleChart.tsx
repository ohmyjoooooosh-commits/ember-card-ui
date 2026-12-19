import { useEffect, useId, useMemo, useRef, type RefObject } from 'react'
import {
  buildDisplacedWavePaths,
  buildLiquidWavePaths,
  sampleLiquidWaveBaseline,
} from '../utils/waveGeometry'
import type { CandleFlameAnchor, CandleIntensity } from './CandleFireCanvas'

export interface EmberCandleDatum {
  /** Unique key per column (e.g. date or category) */
  id: string
  /** Display label for accessibility and tooltips */
  label: string
  /** Primary bar value */
  value: number
  /** Reference baseline / average value for this column */
  baseline: number
}

export interface EmberCandleChartProps {
  data: EmberCandleDatum[]
  /** Whether the parent card is hovered (drives gentle liquid wave motion) */
  animateWave?: boolean
  /** Controlled hovered bar index */
  hoveredIndex: number | null
  /** Callback when hovering a bar */
  onHoverIndex: (index: number | null) => void
  /** Reference to the card container that hosts CandleFireCanvas */
  containerRef: RefObject<HTMLElement | null>
  /** Emits the exact wick-tip pixel anchor relative to containerRef */
  onFlameAnchor: (anchor: CandleFlameAnchor | null, size?: { w: number; h: number }) => void
  /** Multiplier over baseline for breakout glow (default: 2.0) */
  breakoutMultiplier?: number
  /** Multiplier over baseline for 3x mega-burst flame & sparks (default: 3.0) */
  megaMultiplier?: number
  /** Chart height in pixels (default: 80) */
  height?: number
  /** Format value for aria-label */
  formatValue?: (value: number) => string
}

function defaultFormatValue(n: number): string {
  if (n >= 100_000) return `${Math.round(n / 1000)}K`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return n.toLocaleString()
}

/**
 * Full-bleed liquid-gold average wave paired with hover-to-ignite luminous translucent candles.
 * - At rest: sleek ember light pillars (mega-burst columns emit subtle ambient micro-sparks).
 * - On hover (value >= baseline): illuminates into translucent milky-ivory wax with a glassy
 *   cylindrical specular highlight (never darkened) and emits exact wick coordinates to CandleFireCanvas.
 */
export function EmberCandleChart({
  data,
  animateWave = false,
  hoveredIndex,
  onHoverIndex,
  containerRef,
  onFlameAnchor,
  breakoutMultiplier = 2.0,
  megaMultiplier = 3.0,
  height = 80,
  formatValue = defaultFormatValue,
}: EmberCandleChartProps) {
  const uid = useId().replace(/:/g, '')
  const areaPathRef = useRef<SVGPathElement | null>(null)
  const glowPathRef = useRef<SVGPathElement | null>(null)
  const primaryPathRef = useRef<SVGPathElement | null>(null)
  const specularPathRef = useRef<SVGPathElement | null>(null)
  const activeWickRef = useRef<HTMLSpanElement | null>(null)
  const elapsedRef = useRef(0)

  // Measure exact wick-tip pixel coordinates relative to containerRef
  useEffect(() => {
    if (hoveredIndex === null) {
      onFlameAnchor(null)
      return
    }
    const item = data[hoveredIndex]
    if (!item || item.value <= 0 || item.value < item.baseline) {
      onFlameAnchor(null)
      return
    }

    const wickEl = activeWickRef.current
    const cardEl = containerRef.current
    if (!wickEl || !cardEl) {
      onFlameAnchor(null)
      return
    }

    const cardRect = cardEl.getBoundingClientRect()
    const wickRect = wickEl.getBoundingClientRect()
    if (cardRect.width === 0 || cardRect.height === 0) return

    const isMega = item.baseline > 0 && item.value >= item.baseline * megaMultiplier
    const isBreakout =
      isMega || (item.baseline > 0 && item.value >= item.baseline * breakoutMultiplier)
    const intensity: CandleIntensity = isMega ? 'mega' : isBreakout ? 'breakout' : 'normal'

    onFlameAnchor(
      {
        x: wickRect.left + wickRect.width / 2 - cardRect.left,
        y: wickRect.top - cardRect.top,
        intensity,
        key: `${item.id}-${intensity}`,
      },
      { w: cardRect.width, h: cardRect.height },
    )
  }, [hoveredIndex, data, containerRef, onFlameAnchor, breakoutMultiplier, megaMultiplier])

  const SVG_W = 340
  const SVG_H = 74

  const yMax = useMemo(() => {
    const maxBase = data.reduce((mx, d) => Math.max(mx, d.baseline), 100)
    const maxVal = data.reduce((mx, d) => Math.max(mx, d.value), 0)
    return Math.max(maxBase * 2.0, Math.min(maxVal * 1.24, Math.max(maxBase * 2.7, 400)), 220)
  }, [data])

  const coords = useMemo(() => {
    const n = Math.max(data.length, 1)
    const step = SVG_W / n
    return data.map((d, i) => {
      const pct = Math.max(16, Math.min(78, (d.baseline / yMax) * 100))
      return {
        x: (i + 0.5) * step,
        y: SVG_H * (1 - pct / 100),
      }
    })
  }, [data, yMax])

  const staticPaths = useMemo(() => buildLiquidWavePaths(coords, SVG_W, SVG_H), [coords])
  const baselineSamples = useMemo(
    () => sampleLiquidWaveBaseline(coords, SVG_W, SVG_H, 52),
    [coords],
  )

  useEffect(() => {
    const restoreStatic = () => {
      if (areaPathRef.current) areaPathRef.current.setAttribute('d', staticPaths.areaPath)
      if (glowPathRef.current) glowPathRef.current.setAttribute('d', staticPaths.linePath)
      if (primaryPathRef.current) primaryPathRef.current.setAttribute('d', staticPaths.linePath)
      if (specularPathRef.current) specularPathRef.current.setAttribute('d', staticPaths.specularPath)
    }

    if (!animateWave || baselineSamples.length === 0) {
      restoreStatic()
      return
    }

    const mql = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (mql?.matches) {
      restoreStatic()
      return
    }

    const K1 = 2 * Math.PI * 2.6
    const OMEGA1 = (2 * Math.PI) / 4.6
    let rafId: number | null = null
    let lastTs = 0

    const tick = (ts: number) => {
      const dt = lastTs === 0 ? 0.016 : Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000))
      lastTs = ts
      elapsedRef.current += dt
      const t = elapsedRef.current

      const frame = buildDisplacedWavePaths(baselineSamples, SVG_W, SVG_H, (u) => {
        const theta = K1 * u - OMEGA1 * t
        return 2.4 * (Math.sin(theta) + 0.14 * Math.cos(2 * theta))
      })

      if (areaPathRef.current) areaPathRef.current.setAttribute('d', frame.areaPath)
      if (glowPathRef.current) glowPathRef.current.setAttribute('d', frame.linePath)
      if (primaryPathRef.current) primaryPathRef.current.setAttribute('d', frame.linePath)
      if (specularPathRef.current) specularPathRef.current.setAttribute('d', frame.specularPath)

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      restoreStatic()
    }
  }, [animateWave, baselineSamples, staticPaths])

  const areaGradId = `ec-wave-area-${uid}`
  const strokeGradId = `ec-wave-stroke-${uid}`

  return (
    <div
      style={{ height: `${height}px` }}
      className="relative w-full pt-4 select-none"
      onMouseLeave={() => onHoverIndex(null)}
    >
      {/* Layer 1: Full-Bleed Liquid-Gold Average Wave */}
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-y-0 -inset-x-4 z-10 h-full w-[calc(100%+2rem)] overflow-visible"
      >
        <defs>
          <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F4A950" stopOpacity="0.20" />
            <stop offset="52%" stopColor="#E86430" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#E86430" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={strokeGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F4A950" stopOpacity="0.22" />
            <stop offset="18%" stopColor="#F4A950" stopOpacity="0.88" />
            <stop offset="52%" stopColor="#FFE5B0" stopOpacity="0.98" />
            <stop offset="84%" stopColor="#E86A33" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#E86A33" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        <path ref={areaPathRef} d={staticPaths.areaPath} fill={`url(#${areaGradId})`} />
        <path
          ref={glowPathRef}
          d={staticPaths.linePath}
          fill="none"
          stroke="#F4A950"
          strokeOpacity="0.22"
          strokeWidth="5"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
        />
        <path
          ref={primaryPathRef}
          d={staticPaths.linePath}
          fill="none"
          stroke={`url(#${strokeGradId})`}
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
        />
        <path
          ref={specularPathRef}
          d={staticPaths.specularPath}
          fill="none"
          stroke="#FFF6E5"
          strokeOpacity="0.35"
          strokeWidth="0.65"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
        />
      </svg>

      {/* Layer 2: Sleek Ember Pillars -> Hover-Ignited Luminous Translucent Wax Candles */}
      <div className={`relative z-20 flex h-full items-end ${data.length <= 7 ? 'gap-2' : 'gap-1'}`}>
        {data.map((item, idx) => {
          const isHovered = hoveredIndex === idx
          const isRest = item.value <= 0
          const heightPct = isRest ? 0 : Math.max(12, Math.min(82, (item.value / yMax) * 100))
          const isMega = item.baseline > 0 && item.value >= item.baseline * megaMultiplier
          const isBreakout =
            isMega || (item.baseline > 0 && item.value >= item.baseline * breakoutMultiplier)
          const isAbove = item.value >= item.baseline && item.value > 0
          const isIgnited = isHovered && isAbove

          const restingBeamBg = isMega
            ? 'bg-gradient-to-t from-[#E85D2A]/18 via-[#FF7A2F]/90 to-[#FFF0C4]'
            : isBreakout
              ? 'bg-gradient-to-t from-[#E85D2A]/12 via-[#F48A3B]/80 to-[#FFE4A8]'
              : isAbove
                ? 'bg-gradient-to-t from-[#F4A950]/8 via-[#D89448]/60 to-[#F7CA82]'
                : 'bg-gradient-to-t from-white/[0.03] to-white/[0.19] group-hover/bar:to-white/[0.34]'

          const restingWidth = data.length <= 7 ? 'w-[8px]' : 'w-[5px]'
          const candleWidth = data.length <= 7 ? 'w-[9px]' : 'w-[6px]'

          return (
            <button
              key={item.id}
              type="button"
              aria-label={`${item.label} ${formatValue(item.value)}`}
              data-mega-burst={isMega ? 'true' : undefined}
              onMouseEnter={() => onHoverIndex(idx)}
              className="group/bar relative flex h-full flex-1 cursor-default items-end justify-center outline-none"
            >
              {isRest ? (
                <span className="mb-1.5 h-[3px] w-[3px] rounded-full bg-white/[0.16]" />
              ) : isIgnited ? (
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`relative ${candleWidth} transition-all duration-200`}
                >
                  {/* Exact wick tip anchor read by CandleFireCanvas */}
                  <span
                    ref={activeWickRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-full left-1/2 h-[3px] w-[1px] -translate-x-1/2 rounded-t-full bg-[#3A2212]"
                  />

                  {/* Luminous translucent milky-ivory wax body with glassy cylindrical specular ridge */}
                  <div
                    style={{
                      background: isMega
                        ? 'linear-gradient(180deg, rgba(255, 254, 246, 0.98) 0%, rgba(255, 232, 174, 0.92) 34%, rgba(255, 162, 72, 0.66) 70%, rgba(212, 94, 30, 0.24) 100%)'
                        : 'linear-gradient(180deg, rgba(255, 253, 245, 0.96) 0%, rgba(255, 234, 186, 0.88) 30%, rgba(238, 176, 98, 0.58) 68%, rgba(176, 102, 42, 0.18) 100%)',
                      boxShadow: isMega
                        ? '0 0 16px rgba(255, 192, 92, 0.58)'
                        : '0 0 12px rgba(255, 214, 138, 0.42)',
                    }}
                    className="relative h-full w-full overflow-hidden rounded-t-[3px]"
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(168, 86, 24, 0.28) 0%, rgba(255, 255, 255, 0.34) 26%, rgba(255, 255, 255, 0.56) 38%, rgba(255, 242, 210, 0.04) 64%, rgba(154, 76, 22, 0.36) 90%, rgba(255, 236, 190, 0.28) 100%)',
                      }}
                      className="pointer-events-none absolute inset-0"
                    />
                    <span
                      aria-hidden="true"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(255, 230, 178, 0.52) 0%, rgba(255, 255, 255, 0.98) 40%, rgba(255, 228, 172, 0.62) 100%)',
                      }}
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px] rounded-t-[3px]"
                    />
                  </div>

                  {/* Soft horizon contact glow */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-[1px] left-1/2 h-[2px] -translate-x-1/2 rounded-full blur-[2px] ${
                      isMega ? 'w-[20px] bg-[#FFD88A]/75' : 'w-[14px] bg-[#FFE2A8]/55'
                    }`}
                  />
                </div>
              ) : (
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`relative rounded-t-full transition-all duration-150 ${restingWidth} ${restingBeamBg} ${
                    isHovered ? 'brightness-125' : ''
                  }`}
                >
                  {isMega ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-[2.5px] left-1/2 h-[5.5px] w-[5.5px] -translate-x-1/2 rounded-full bg-[#FFFDF2] shadow-[0_0_12px_3px_rgba(255,158,56,0.92)]"
                      />
                      <span aria-hidden="true" className="ec-idle-spark ec-idle-spark-left" />
                      <span aria-hidden="true" className="ec-idle-spark ec-idle-spark-right" />
                    </>
                  ) : isBreakout ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-[2px] left-1/2 h-[4.5px] w-[4.5px] -translate-x-1/2 rounded-full bg-[#FFF7E6] shadow-[0_0_9px_2px_rgba(255,162,64,0.82)]"
                    />
                  ) : isAbove ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-[1.5px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-[#FFE6B5] shadow-[0_0_5px_1px_rgba(244,169,80,0.6)]"
                    />
                  ) : null}
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Subtle fading horizon hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent"
      />
    </div>
  )
}
