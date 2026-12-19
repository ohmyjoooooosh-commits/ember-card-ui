import { useMemo, useRef, useState } from 'react'
import { Flame, Sparkles } from 'lucide-react'
import {
  CARD_THEMES,
  CARD_THEME_ORDER,
  CandleFireCanvas,
  EmberCandleChart,
  EmberProgressRail,
  NoirCardSurface,
  type CardThemeId,
  type CandleFlameAnchor,
  type EmberCandleDatum,
} from '../index'

const SAMPLE_7D: EmberCandleDatum[] = [
  { id: 'd1', label: '周一', value: 1800, baseline: 2600 },
  { id: 'd2', label: '周二', value: 3200, baseline: 2600 },
  { id: 'd3', label: '周三', value: 0, baseline: 2600 },
  { id: 'd4', label: '周四', value: 5800, baseline: 2600 },
  { id: 'd5', label: '周五', value: 2400, baseline: 2600 },
  { id: 'd6', label: '周六', value: 9600, baseline: 2600 },
  { id: 'd7', label: '周日', value: 4100, baseline: 2600 },
]

export function App() {
  const [theme, setTheme] = useState<CardThemeId>('firelight')
  const [cardHovered, setCardHovered] = useState(false)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [flameAnchor, setFlameAnchor] = useState<CandleFlameAnchor | null>(null)
  const [cardSize, setCardSize] = useState({ w: 360, h: 320 })
  const cardRef = useRef<HTMLElement | null>(null)

  const handleFlameAnchor = useMemo(
    () => (anchor: CandleFlameAnchor | null, size?: { w: number; h: number }) => {
      setFlameAnchor(anchor)
      if (size) setCardSize(size)
    },
    [],
  )

  const hoveredItem = hoveredIdx !== null ? SAMPLE_7D[hoveredIdx] ?? null : null
  const activePreset = CARD_THEMES[theme]

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-10 px-6 py-14">
      <header className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F4A950]/25 bg-[#F4A950]/10 px-3 py-1 text-[11px] font-medium text-[#FFE0A8]">
          <Sparkles className="h-3 w-3" />
          <span>ember-card-ui · Zero-Bloat Card &amp; Light Physics</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#FAF6EE]">
          卡片视觉原语与物理光影实验室
        </h1>
        <p className="mt-2 max-w-xl text-sm text-[#9A9086]">
          悬停下方光柱点亮半透明发光蜡烛；悬停 <strong className="text-[#FFE0A8]">周六 (3.7×)</strong>{' '}
          触发实时 Canvas 2D 爆燃火花与平方反比点光源传播。
        </p>
      </header>

      {/* Theme Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {CARD_THEME_ORDER.map((id) => {
          const t = CARD_THEMES[id]
          const active = id === theme
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTheme(id)}
              className={`flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition ${
                active
                  ? 'border-[#F4A950]/50 bg-white/[0.08] text-[#FAF6EE]'
                  : 'border-white/[0.08] bg-white/[0.02] text-[#9A9086] hover:border-white/[0.18] hover:text-[#FAF6EE]'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: t.swatch }}
              />
              <span>{t.name}</span>
            </button>
          )
        })}
      </div>

      {/* Live Interactive Flagship Card */}
      <div className="w-full max-w-[360px]">
        <NoirCardSurface
          ref={cardRef}
          theme={theme}
          onMouseEnter={() => setCardHovered(true)}
          onMouseLeave={() => {
            setCardHovered(false)
            setHoveredIdx(null)
          }}
          className="w-full"
        >
          <div className="px-4 pt-4 pb-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5" style={{ color: activePreset.accentHex }} />
                <span className="text-[13.5px] font-bold tracking-[-0.015em]">
                  {activePreset.englishName}
                </span>
              </div>
              <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10.5px] text-[#9A9086]">
                7D Demo
              </span>
            </div>

            <div className="mt-4">
              <div className="text-[11px] text-[#A49B91]">总曝光</div>
              <div className="mt-1 bg-gradient-to-b from-[#FFF9F0] via-[#F4E6D1] to-[#D4B78E] bg-clip-text text-[40px] font-extrabold leading-[0.98] tracking-[-0.04em] text-transparent tabular-nums">
                26.9K
              </div>
            </div>

            <div className="mt-5 mb-1 flex h-4 items-center justify-between text-[11px] tabular-nums">
              {hoveredItem ? (
                <>
                  <span className="flex items-center gap-1.5 font-semibold text-[#F7F1E8]">
                    <span>
                      {hoveredItem.label} · {(hoveredItem.value / 1000).toFixed(1)}K
                    </span>
                    {hoveredItem.value >= hoveredItem.baseline * 3 && (
                      <span className="rounded-full bg-[#FF6B1A]/25 px-1.5 py-[1px] text-[9.5px] font-bold text-[#FFD27D] ring-1 ring-[#FF9B38]/40">
                        {(hoveredItem.value / hoveredItem.baseline).toFixed(1)}× 爆燃
                      </span>
                    )}
                  </span>
                  <span style={{ color: activePreset.accentHex }}>均线 2.6K</span>
                </>
              ) : (
                <>
                  <span className="text-[#9A9086]">
                    均线 <span style={{ color: activePreset.accentHex }}>2.6K/日</span>
                  </span>
                  <span className="text-[10px] text-[#787068]">悬停光柱点亮烛火</span>
                </>
              )}
            </div>

            <EmberCandleChart
              data={SAMPLE_7D}
              animateWave={cardHovered}
              hoveredIndex={hoveredIdx}
              onHoverIndex={setHoveredIdx}
              containerRef={cardRef}
              onFlameAnchor={handleFlameAnchor}
            />

            <div className="mt-3.5 space-y-2.5 pt-2">
              <EmberProgressRail
                label="季度目标曝光"
                value={342_000}
                target={500_000}
                theme={theme}
              />
              <EmberProgressRail
                label="核心里程碑"
                value={380}
                target={500}
                theme={theme}
              />
            </div>
          </div>

          <CandleFireCanvas
            anchor={flameAnchor}
            cardWidth={cardSize.w}
            cardHeight={cardSize.h}
          />
        </NoirCardSurface>
      </div>
    </main>
  )
}
