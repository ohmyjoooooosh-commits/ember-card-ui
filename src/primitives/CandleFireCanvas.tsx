import { useEffect, useRef } from 'react'

export type CandleIntensity = 'normal' | 'breakout' | 'mega'

export interface CandleFlameAnchor {
  /** Exact wick tip X in pixels relative to the card container */
  x: number
  /** Exact wick tip Y in pixels relative to the card container */
  y: number
  intensity: CandleIntensity
  /** Unique key per bar so moving between bars retriggers mega ignition burst */
  key: string
}

export interface CandleFireCanvasProps {
  anchor: CandleFlameAnchor | null
  cardWidth: number
  cardHeight: number
  className?: string
}

interface Spark {
  x: number
  y: number
  px: number
  py: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  wobblePhase: number
  wobbleAmp: number
}

/**
 * Zero-dependency Canvas 2D Physics Fire, Crackling Embers & Inverse-Square Point-Light Engine.
 * - Anchors strictly to the exact DOM pixel coordinate of the active candle wick tip.
 * - Uses additive ('lighter') blending + mix-blend-screen for realistic warm light falloff.
 * - Automatically pauses its rAF loop when idle (0% idle CPU) and respects prefers-reduced-motion.
 */
export function CandleFireCanvas({
  anchor,
  cardWidth,
  cardHeight,
  className = '',
}: CandleFireCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const anchorRef = useRef<CandleFlameAnchor | null>(anchor)
  const sparksRef = useRef<Spark[]>([])
  const flashRef = useRef<{ x: number; y: number; progress: number } | null>(null)
  const lastKeyRef = useRef<string | null>(null)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    anchorRef.current = anchor

    // Trigger instant '砰!' ignition flash + burst of high-velocity sparks on 3x mega-burst entry
    if (anchor && anchor.intensity === 'mega' && anchor.key !== lastKeyRef.current) {
      lastKeyRef.current = anchor.key
      flashRef.current = { x: anchor.x, y: anchor.y - 6, progress: 0 }

      const burstCount = 20
      for (let i = 0; i < burstCount; i++) {
        const spreadAngle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45
        const speed = 95 + Math.random() * 195
        sparksRef.current.push({
          x: anchor.x + (Math.random() - 0.5) * 3,
          y: anchor.y - 2 - Math.random() * 6,
          px: anchor.x,
          py: anchor.y - 2,
          vx: Math.cos(spreadAngle) * speed,
          vy: Math.sin(spreadAngle) * speed - 35,
          life: 0,
          maxLife: 0.34 + Math.random() * 0.44,
          size: 1.1 + Math.random() * 1.4,
          wobblePhase: Math.random() * Math.PI * 2,
          wobbleAmp: 12 + Math.random() * 24,
        })
      }
    } else if (!anchor) {
      lastKeyRef.current = null
    }

    // Idle guard before touching Canvas 2D context (0% idle CPU & clean SSR/jsdom mount)
    if (!anchor && sparksRef.current.length === 0 && !flashRef.current) {
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const mql = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const reducedMotion = Boolean(mql?.matches)

    if (rafRef.current !== null) return

    let lastTs = 0
    let sparkCarry = 0

    const drawTeardrop = (
      cx: number,
      baseY: number,
      width: number,
      height: number,
      tipOffsetX: number,
      fillStyle: CanvasGradient | string,
    ) => {
      ctx.beginPath()
      ctx.moveTo(cx, baseY)
      ctx.bezierCurveTo(
        cx - width,
        baseY - height * 0.24,
        cx - width * 0.68 + tipOffsetX * 0.35,
        baseY - height * 0.72,
        cx + tipOffsetX,
        baseY - height,
      )
      ctx.bezierCurveTo(
        cx + width * 0.68 + tipOffsetX * 0.35,
        baseY - height * 0.72,
        cx + width,
        baseY - height * 0.24,
        cx,
        baseY,
      )
      ctx.closePath()
      ctx.fillStyle = fillStyle
      ctx.fill()
    }

    const renderFrame = (ts: number) => {
      const dt = lastTs === 0 ? 0.016 : Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000))
      lastTs = ts
      const t = ts * 0.001

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.round(cardWidth))
      const h = Math.max(1, Math.round(cardHeight))
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      const cur = anchorRef.current

      if (cur) {
        const isMega = cur.intensity === 'mega'
        const isBreakout = cur.intensity === 'breakout'

        const flick1 = reducedMotion
          ? 0
          : Math.sin(t * 14.3) * 0.5 + Math.sin(t * 23.7 + 1.1) * 0.3 + Math.sin(t * 37.1) * 0.2
        const flick2 = reducedMotion
          ? 0
          : Math.cos(t * 11.2 + 0.4) * 0.6 + Math.sin(t * 19.5) * 0.4
        const lightPulse = 1 + flick1 * (isMega ? 0.14 : 0.06)

        const fx = cur.x
        const fy = cur.y + 1.5
        const flameH =
          (isMega ? 27 : isBreakout ? 15.5 : 12.5) * (1 + flick2 * (isMega ? 0.14 : 0.07))
        const flameW = (isMega ? 8.2 : isBreakout ? 5.2 : 4.2) * (1 - flick2 * 0.05)
        const sway = flick1 * (isMega ? 3.8 : 1.4)

        // 1. Inverse-square point-light falloff centered on THIS candle's real flame
        const lightY = fy - flameH * 0.48
        const farRadius = (isMega ? 255 : isBreakout ? 128 : 96) * lightPulse
        const farGrad = ctx.createRadialGradient(fx, lightY, 0, fx, lightY, farRadius)
        if (isMega) {
          farGrad.addColorStop(0, `rgba(255, 146, 48, ${(0.34 * lightPulse).toFixed(3)})`)
          farGrad.addColorStop(0.18, `rgba(255, 98, 24, ${(0.18 * lightPulse).toFixed(3)})`)
          farGrad.addColorStop(0.42, `rgba(232, 62, 14, ${(0.072 * lightPulse).toFixed(3)})`)
          farGrad.addColorStop(0.72, `rgba(180, 38, 8, ${(0.02 * lightPulse).toFixed(3)})`)
          farGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
        } else {
          farGrad.addColorStop(0, `rgba(255, 192, 92, ${(0.24 * lightPulse).toFixed(3)})`)
          farGrad.addColorStop(0.28, `rgba(244, 136, 44, ${(0.095 * lightPulse).toFixed(3)})`)
          farGrad.addColorStop(0.62, `rgba(210, 88, 24, ${(0.025 * lightPulse).toFixed(3)})`)
          farGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
        }
        ctx.fillStyle = farGrad
        ctx.beginPath()
        ctx.arc(fx, lightY, farRadius, 0, Math.PI * 2)
        ctx.fill()

        const nearRadius = (isMega ? 36 : isBreakout ? 22 : 17) * lightPulse
        const nearGrad = ctx.createRadialGradient(fx, lightY, 0, fx, lightY, nearRadius)
        nearGrad.addColorStop(0, `rgba(255, 244, 200, ${(isMega ? 0.62 : 0.46).toFixed(3)})`)
        nearGrad.addColorStop(0.45, `rgba(255, 158, 46, ${(isMega ? 0.26 : 0.16).toFixed(3)})`)
        nearGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = nearGrad
        ctx.beginPath()
        ctx.arc(fx, lightY, nearRadius, 0, Math.PI * 2)
        ctx.fill()

        // 2. Volumetric multi-layer flame locked onto wick tip
        if (isMega) {
          const lickLGrad = ctx.createLinearGradient(fx - 3, fy, fx - 8, fy - flameH * 0.72)
          lickLGrad.addColorStop(0, 'rgba(235, 56, 12, 0.88)')
          lickLGrad.addColorStop(0.6, 'rgba(255, 148, 36, 0.72)')
          lickLGrad.addColorStop(1, 'rgba(255, 232, 140, 0)')
          drawTeardrop(
            fx - 1.5,
            fy - 1,
            4.2,
            flameH * (0.62 + Math.sin(t * 21) * 0.14),
            -6.5 + sway * 0.6,
            lickLGrad,
          )

          const lickRGrad = ctx.createLinearGradient(fx + 3, fy, fx + 8, fy - flameH * 0.68)
          lickRGrad.addColorStop(0, 'rgba(235, 56, 12, 0.88)')
          lickRGrad.addColorStop(0.6, 'rgba(255, 148, 36, 0.72)')
          lickRGrad.addColorStop(1, 'rgba(255, 232, 140, 0)')
          drawTeardrop(
            fx + 1.5,
            fy - 1,
            4.0,
            flameH * (0.58 + Math.cos(t * 18.5) * 0.14),
            6.5 + sway * 0.6,
            lickRGrad,
          )
        }

        const outerGrad = ctx.createLinearGradient(fx, fy, fx + sway, fy - flameH)
        outerGrad.addColorStop(0, isMega ? 'rgba(230, 52, 10, 0.92)' : 'rgba(244, 92, 22, 0.88)')
        outerGrad.addColorStop(0.45, 'rgba(255, 166, 46, 0.94)')
        outerGrad.addColorStop(0.82, 'rgba(255, 234, 152, 0.86)')
        outerGrad.addColorStop(1, 'rgba(255, 252, 230, 0.15)')
        drawTeardrop(fx, fy, flameW, flameH, sway, outerGrad)

        const coreGrad = ctx.createLinearGradient(fx, fy - 0.5, fx + sway * 0.4, fy - flameH * 0.62)
        coreGrad.addColorStop(0, 'rgba(255, 255, 250, 0.96)')
        coreGrad.addColorStop(0.65, 'rgba(255, 246, 198, 0.92)')
        coreGrad.addColorStop(1, 'rgba(255, 220, 120, 0)')
        drawTeardrop(fx, fy - 0.8, flameW * 0.48, flameH * 0.62, sway * 0.45, coreGrad)

        const blueGrad = ctx.createRadialGradient(fx, fy - 0.5, 0, fx, fy - 0.5, isMega ? 4.2 : 2.8)
        blueGrad.addColorStop(0, 'rgba(105, 175, 255, 0.45)')
        blueGrad.addColorStop(1, 'rgba(60, 120, 255, 0)')
        ctx.fillStyle = blueGrad
        ctx.beginPath()
        ctx.arc(fx, fy - 0.5, isMega ? 4.2 : 2.8, 0, Math.PI * 2)
        ctx.fill()

        if (isMega && !reducedMotion) {
          sparkCarry += dt * 36
          while (sparkCarry >= 1) {
            sparkCarry -= 1
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.18
            const speed = 75 + Math.random() * 145
            sparksRef.current.push({
              x: fx + (Math.random() - 0.5) * 4,
              y: fy - 4 - Math.random() * 8,
              px: fx,
              py: fy - 4,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 25,
              life: 0,
              maxLife: 0.35 + Math.random() * 0.45,
              size: 0.9 + Math.random() * 1.3,
              wobblePhase: Math.random() * Math.PI * 2,
              wobbleAmp: 18 + Math.random() * 32,
            })
          }
        }
      }

      // 3. Instant ignition flash pulse
      if (flashRef.current) {
        const fl = flashRef.current
        fl.progress += dt / 0.28
        if (fl.progress >= 1) {
          flashRef.current = null
        } else {
          const easeOut = 1 - Math.pow(1 - fl.progress, 3)
          const alpha = (1 - fl.progress) * (1 - fl.progress)
          const r = 14 + easeOut * 115
          const flGrad = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, r)
          flGrad.addColorStop(0, `rgba(255, 255, 240, ${(0.78 * alpha).toFixed(3)})`)
          flGrad.addColorStop(0.28, `rgba(255, 188, 72, ${(0.45 * alpha).toFixed(3)})`)
          flGrad.addColorStop(0.65, `rgba(255, 86, 20, ${(0.14 * alpha).toFixed(3)})`)
          flGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
          ctx.fillStyle = flGrad
          ctx.beginPath()
          ctx.arc(fl.x, fl.y, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 4. Physics sparks with motion-blurred ember streaks & color-temperature cooling
      const nextSparks: Spark[] = []
      for (const s of sparksRef.current) {
        s.life += dt
        if (s.life >= s.maxLife) continue

        s.px = s.x
        s.py = s.y

        const drag = Math.pow(0.18, dt)
        s.vx *= drag
        s.vy = s.vy * Math.pow(0.32, dt) + 42 * dt
        s.x += (s.vx + Math.sin(t * 16 + s.wobblePhase) * s.wobbleAmp) * dt
        s.y += s.vy * dt

        const u = s.life / s.maxLife
        const fade = Math.pow(1 - u, 1.4)

        const r = 255
        const g = Math.round(u < 0.28 ? 250 - u * 180 : 200 - (u - 0.28) * 210)
        const b = Math.round(u < 0.22 ? 225 - u * 900 : 18)

        ctx.strokeStyle = `rgba(${r}, ${Math.max(40, g)}, ${Math.max(8, b)}, ${(0.95 * fade).toFixed(3)})`
        ctx.lineWidth = s.size * (1 - u * 0.45)
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(s.px, s.py)
        ctx.lineTo(s.x, s.y)
        ctx.stroke()

        ctx.fillStyle = `rgba(255, ${Math.max(120, g + 35)}, ${Math.max(40, b + 40)}, ${(0.98 * fade).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size * 0.65 * (1 - u * 0.3), 0, Math.PI * 2)
        ctx.fill()

        nextSparks.push(s)
      }
      sparksRef.current = nextSparks

      if (anchorRef.current || sparksRef.current.length > 0 || flashRef.current) {
        rafRef.current = window.requestAnimationFrame(renderFrame)
      } else {
        rafRef.current = null
      }
    }

    rafRef.current = window.requestAnimationFrame(renderFrame)
  }, [anchor, cardWidth, cardHeight])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[25] h-full w-full mix-blend-screen ${className}`}
    />
  )
}
