import { useState, type ReactNode } from 'react'

export interface EyelidBox {
  leftPct: number
  topPct: number
  widthPct: number
  heightPct: number
}

export interface SmokeOriginBox {
  leftPct: number
  topPct: number
  widthPct: number
  heightPct: number
}

export interface ParallaxStageProps {
  /** Normalized pointer offset x in [-1, 1] */
  parallaxX?: number
  /** Normalized pointer offset y in [-1, 1] */
  parallaxY?: number
  /** Main artwork URL (optional if passing custom children) */
  artworkSrc?: string
  artworkAlt?: string
  /** Feather the bottom edge seamlessly into the dark horizon (default: true) */
  featherBottom?: boolean
  /** Optional pixel-aligned blinking eyelids */
  eyelids?: EyelidBox[]
  /** Optional rising SVG curling smoke overlay */
  smokeBox?: SmokeOriginBox
  /** Enable spring wobble on click (default: true) */
  clickWobble?: boolean
  className?: string
  children?: ReactNode
}

/**
 * 2.5D interactive character stage with mouse-driven parallax tilt, seamless feathered bottom
 * fade, optional blinking eyelids, curling SVG smoke ribbons, and click spring wobble.
 */
export function ParallaxStage({
  parallaxX = 0,
  parallaxY = 0,
  artworkSrc,
  artworkAlt = '',
  featherBottom = true,
  eyelids,
  smokeBox,
  clickWobble = true,
  className = '',
  children,
}: ParallaxStageProps) {
  const [wobbleTick, setWobbleTick] = useState(0)

  const transform = `translate3d(${(parallaxX * 5.5).toFixed(2)}px, ${(parallaxY * 3.2).toFixed(2)}px, 0) rotate(${(parallaxX * 2.2).toFixed(2)}deg)`

  return (
    <div
      style={{ transform }}
      className={`transition-transform duration-200 ease-out will-change-transform ${className}`}
    >
      <div
        key={wobbleTick}
        onClick={clickWobble ? () => setWobbleTick((n) => n + 1) : undefined}
        className={`relative h-full w-full origin-bottom ${
          clickWobble ? 'cursor-pointer' : ''
        } ${wobbleTick > 0 ? 'ec-spring-wobble' : ''}`}
      >
        {artworkSrc && (
          <img
            src={artworkSrc}
            alt={artworkAlt}
            draggable={false}
            style={
              featherBottom
                ? {
                    maskImage:
                      'linear-gradient(to bottom, #000 0%, #000 60%, rgba(0,0,0,0.42) 80%, transparent 97%)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, #000 0%, #000 60%, rgba(0,0,0,0.42) 80%, transparent 97%)',
                  }
                : undefined
            }
            className="pointer-events-none relative z-10 h-full w-full object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,0.85)]"
          />
        )}

        {eyelids?.map((lid, i) => (
          <span
            key={i}
            aria-hidden="true"
            style={{
              left: `${lid.leftPct}%`,
              top: `${lid.topPct}%`,
              width: `${lid.widthPct}%`,
              height: `${lid.heightPct}%`,
              borderRadius: '44% 44% 52% 52%',
              background: 'linear-gradient(180deg, #1A1714 0%, #12100E 85%, #080706 100%)',
              boxShadow: '0 1px 1.5px rgba(0, 0, 0, 0.85)',
            }}
            className="ec-eyelid-blink pointer-events-none absolute z-[12]"
          />
        ))}

        {smokeBox && (
          <div
            aria-hidden="true"
            style={{
              left: `${smokeBox.leftPct}%`,
              top: `${smokeBox.topPct}%`,
              width: `${smokeBox.widthPct}%`,
              height: `${smokeBox.heightPct}%`,
            }}
            className="pointer-events-none absolute z-[16] overflow-visible"
          >
            <svg
              viewBox="0 0 60 110"
              fill="none"
              className="h-full w-full overflow-visible"
              style={{
                filter: 'blur(1.2px) drop-shadow(0 0 3px rgba(10, 9, 8, 0.55))',
              }}
            >
              <path
                d="M 18 106 C 14 88, 28 74, 21 56 C 15 38, 34 24, 30 4"
                stroke="rgba(232, 240, 250, 0.72)"
                strokeWidth="2.4"
                strokeLinecap="round"
                className="ec-smoke-ribbon-primary"
              />
              <path
                d="M 20 106 C 27 86, 12 70, 25 50 C 35 34, 18 18, 36 2"
                stroke="rgba(255, 246, 232, 0.58)"
                strokeWidth="2.0"
                strokeLinecap="round"
                className="ec-smoke-ribbon-secondary"
              />
            </svg>

            <span
              style={{
                left: '26%',
                bottom: '2%',
                animationDelay: '0s',
                background:
                  'radial-gradient(ellipse at center, rgba(236, 242, 250, 0.62) 0%, rgba(210, 222, 238, 0.22) 55%, transparent 78%)',
              }}
              className="ec-smoke-puff absolute h-[14px] w-[14px] rounded-full blur-[3px]"
            />
            <span
              style={{
                left: '30%',
                bottom: '4%',
                animationDelay: '-2.1s',
                background:
                  'radial-gradient(ellipse at center, rgba(255, 246, 232, 0.55) 0%, rgba(220, 214, 206, 0.20) 55%, transparent 78%)',
              }}
              className="ec-smoke-puff absolute h-[12px] w-[16px] rounded-full blur-[3.5px]"
            />
          </div>
        )}

        {children}
      </div>
    </div>
  )
}
