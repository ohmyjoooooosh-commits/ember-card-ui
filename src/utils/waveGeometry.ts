/**
 * Pure-math Fritsch-Carlson monotone cubic spline & real-time liquid wave geometry.
 * Zero external charting libraries required.
 */

export interface WavePoint {
  x: number
  y: number
}

export interface WaveBaselineSample {
  x: number
  y: number
  u: number
}

export interface WavePaths {
  linePath: string
  specularPath: string
  areaPath: string
}

interface CubicSegment {
  x0: number
  y0: number
  cp1x: number
  cp1y: number
  cp2x: number
  cp2y: number
  x1: number
  y1: number
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function buildMonotoneSegments(
  points: WavePoint[],
  width: number,
  height: number,
): CubicSegment[] {
  if (points.length === 0) return []
  const pts = [
    { x: 0, y: points[0].y },
    ...points,
    { x: width, y: points[points.length - 1].y },
  ]
  const n = pts.length
  const d: number[] = []
  const h: number[] = []

  for (let i = 0; i < n - 1; i++) {
    const dx = pts[i + 1].x - pts[i].x
    h.push(dx)
    d.push(dx === 0 ? 0 : (pts[i + 1].y - pts[i].y) / dx)
  }

  const m: number[] = new Array(n).fill(0)
  m[0] = d[0]
  m[n - 1] = d[n - 2]

  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0
    } else {
      const w1 = 2 * h[i] + h[i - 1]
      const w2 = h[i] + 2 * h[i - 1]
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    }
  }

  const segs: CubicSegment[] = []
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i]
    const p1 = pts[i + 1]
    const dx = h[i]
    segs.push({
      x0: p0.x,
      y0: p0.y,
      cp1x: p0.x + dx / 3,
      cp1y: clamp(p0.y + (m[i] * dx) / 3, 2, height - 2),
      cp2x: p1.x - dx / 3,
      cp2y: clamp(p1.y - (m[i + 1] * dx) / 3, 2, height - 2),
      x1: p1.x,
      y1: p1.y,
    })
  }
  return segs
}

function evalCubic(p0: number, c1: number, c2: number, p1: number, t: number): number {
  const mt = 1 - t
  return mt * mt * mt * p0 + 3 * mt * mt * t * c1 + 3 * mt * t * t * c2 + t * t * t * p1
}

function segmentsToSvgLine(segs: CubicSegment[], yOffset = 0): string {
  if (segs.length === 0) return ''
  let d = `M ${segs[0].x0.toFixed(1)},${(segs[0].y0 + yOffset).toFixed(1)}`
  for (const s of segs) {
    d += ` C ${s.cp1x.toFixed(1)},${(s.cp1y + yOffset).toFixed(1)} ${s.cp2x.toFixed(1)},${(s.cp2y + yOffset).toFixed(1)} ${s.x1.toFixed(1)},${(s.y1 + yOffset).toFixed(1)}`
  }
  return d
}

/**
 * Generates smooth SVG line, specular highlight, and filled area paths from control points.
 */
export function buildLiquidWavePaths(
  points: WavePoint[],
  width: number,
  height: number,
): WavePaths {
  if (points.length === 0) {
    return { linePath: '', specularPath: '', areaPath: '' }
  }
  const segs = buildMonotoneSegments(points, width, height)
  const linePath = segmentsToSvgLine(segs, 0)
  const specularPath = segmentsToSvgLine(segs, 1.3)
  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`
  return { linePath, specularPath, areaPath }
}

/**
 * Pre-samples the monotone spline into evenly spaced points for 60fps wave displacement.
 */
export function sampleLiquidWaveBaseline(
  points: WavePoint[],
  width: number,
  height: number,
  sampleCount = 56,
): WaveBaselineSample[] {
  if (points.length === 0) return []
  const segs = buildMonotoneSegments(points, width, height)

  const evalAtX = (targetX: number): number => {
    const seg =
      segs.find((s) => targetX >= s.x0 && targetX <= s.x1) ??
      (targetX <= segs[0].x0 ? segs[0] : segs[segs.length - 1])
    const dx = seg.x1 - seg.x0
    const t = dx <= 0 ? 0 : clamp((targetX - seg.x0) / dx, 0, 1)
    return evalCubic(seg.y0, seg.cp1y, seg.cp2y, seg.y1, t)
  }

  const samples: WaveBaselineSample[] = []
  const steps = Math.max(24, sampleCount)
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const x = u * width
    samples.push({ x, y: evalAtX(x), u })
  }
  return samples
}

/**
 * Applies a real-time vertical displacement function to pre-sampled wave points.
 */
export function buildDisplacedWavePaths(
  baseline: WaveBaselineSample[],
  width: number,
  height: number,
  displace: (u: number) => number,
): WavePaths {
  if (baseline.length === 0) {
    return { linePath: '', specularPath: '', areaPath: '' }
  }

  let linePath = ''
  let specularPath = ''

  for (let i = 0; i < baseline.length; i++) {
    const p = baseline[i]
    const y = clamp(p.y + displace(p.u), 2, height - 2)
    const cmd = i === 0 ? 'M' : 'L'
    linePath += `${cmd} ${p.x.toFixed(1)},${y.toFixed(1)} `
    specularPath += `${cmd} ${p.x.toFixed(1)},${(y + 1.3).toFixed(1)} `
  }

  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`
  return { linePath, specularPath, areaPath }
}
