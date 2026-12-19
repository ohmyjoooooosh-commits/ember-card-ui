// Primitives
export {
  NoirCardSurface,
  type NoirCardSurfaceProps,
} from './primitives/NoirCardSurface'
export {
  CandleFireCanvas,
  type CandleFireCanvasProps,
  type CandleFlameAnchor,
  type CandleIntensity,
} from './primitives/CandleFireCanvas'
export {
  EmberCandleChart,
  type EmberCandleChartProps,
  type EmberCandleDatum,
} from './primitives/EmberCandleChart'
export {
  EmberProgressRail,
  type EmberProgressRailProps,
} from './primitives/EmberProgressRail'
export {
  ParallaxStage,
  type ParallaxStageProps,
  type EyelidBox,
  type SmokeOriginBox,
} from './primitives/ParallaxStage'

// Theme Tokens
export {
  CARD_THEMES,
  CARD_THEME_ORDER,
  type CardThemeId,
  type CardThemePreset,
} from './themes/presets'

// Pure Math Geometry
export {
  buildLiquidWavePaths,
  sampleLiquidWaveBaseline,
  buildDisplacedWavePaths,
  type WavePoint,
  type WaveBaselineSample,
  type WavePaths,
} from './utils/waveGeometry'
