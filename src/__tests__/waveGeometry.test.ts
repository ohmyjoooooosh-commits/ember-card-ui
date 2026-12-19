import { describe, expect, it } from 'vitest'
import {
  buildDisplacedWavePaths,
  buildLiquidWavePaths,
  sampleLiquidWaveBaseline,
} from '../utils/waveGeometry'

describe('waveGeometry', () => {
  it('returns empty paths for empty input', () => {
    expect(buildLiquidWavePaths([], 340, 74)).toEqual({
      linePath: '',
      specularPath: '',
      areaPath: '',
    })
  })

  it('generates valid monotone cubic SVG paths and area closure', () => {
    const pts = [
      { x: 40, y: 50 },
      { x: 140, y: 30 },
      { x: 240, y: 42 },
      { x: 300, y: 20 },
    ]
    const paths = buildLiquidWavePaths(pts, 340, 74)
    expect(paths.linePath.startsWith('M 0.0,')).toBe(true)
    expect(paths.linePath).toContain('C ')
    expect(paths.areaPath.endsWith('L 340,74 L 0,74 Z')).toBe(true)
  })

  it('samples baseline points and applies vertical displacement cleanly', () => {
    const pts = [
      { x: 50, y: 40 },
      { x: 250, y: 40 },
    ]
    const samples = sampleLiquidWaveBaseline(pts, 300, 80, 32)
    expect(samples).toHaveLength(33)
    expect(samples[0].u).toBe(0)
    expect(samples[32].u).toBe(1)

    const displaced = buildDisplacedWavePaths(samples, 300, 80, () => 4)
    expect(displaced.linePath).toContain('44.0')
    expect(displaced.areaPath.endsWith('L 300,80 L 0,80 Z')).toBe(true)
  })
})
