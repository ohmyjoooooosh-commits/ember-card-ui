import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react'
import { CARD_THEMES, type CardThemeId } from '../themes/presets'

export interface NoirCardSurfaceProps extends HTMLAttributes<HTMLElement> {
  /** Built-in visual theme preset */
  theme?: CardThemeId
  /** Enable subtle photographic SVG film grain overlay (default: true) */
  filmGrain?: boolean
  /** Film grain opacity (default: 0.045) */
  grainOpacity?: number
  /** Optional custom atmospheric background CSS gradient overriding theme */
  atmosphereBg?: string
  children: ReactNode
}

/**
 * Obsidian / Darkroom card container with layered radial atmosphere and photographic film grain.
 * Designed as the base canvas for luminous data visualizations and 2.5D character stages.
 */
export const NoirCardSurface = forwardRef<HTMLElement, NoirCardSurfaceProps>(
  function NoirCardSurface(
    {
      theme = 'firelight',
      filmGrain = true,
      grainOpacity = 0.045,
      atmosphereBg,
      className = '',
      children,
      ...rest
    },
    ref,
  ) {
    const grainId = useId().replace(/:/g, '')
    const preset = CARD_THEMES[theme]

    return (
      <section
        ref={ref}
        data-ember-theme={theme}
        className={`relative overflow-hidden rounded-2xl border select-none ${preset.surfaceClass} ${className}`}
        {...rest}
      >
        {/* Layer 0A: Radial Atmospheric Light Wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{ background: atmosphereBg ?? preset.atmosphereBg }}
        />

        {/* Layer 0B: Photographic Film Grain */}
        {filmGrain && (
          <svg
            aria-hidden="true"
            style={{ opacity: grainOpacity }}
            className="pointer-events-none absolute inset-0 z-0 h-full w-full mix-blend-overlay"
          >
            <filter id={`ec-grain-${grainId}`}>
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.82"
                numOctaves="2"
                stitchTiles="stitch"
              />
            </filter>
            <rect width="100%" height="100%" filter={`url(#ec-grain-${grainId})`} />
          </svg>
        )}

        {/* Foreground content */}
        <div className="relative z-10">{children}</div>
      </section>
    )
  },
)
