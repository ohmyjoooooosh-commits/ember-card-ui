import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createRef } from 'react'
import {
  CARD_THEMES,
  CARD_THEME_ORDER,
  CandleFireCanvas,
  EmberCandleChart,
  EmberProgressRail,
  NoirCardSurface,
} from '../index'

describe('ember-card-ui primitives', () => {
  it('exports all 5 curated theme presets', () => {
    expect(CARD_THEME_ORDER).toHaveLength(5)
    for (const id of CARD_THEME_ORDER) {
      expect(CARD_THEMES[id].id).toBe(id)
      expect(CARD_THEMES[id].atmosphereBg).toBeTruthy()
    }
  })

  it('renders NoirCardSurface with theme attribute and film grain', () => {
    const html = renderToStaticMarkup(
      <NoirCardSurface theme="firelight">
        <span>Hello Noir</span>
      </NoirCardSurface>,
    )
    expect(html).toContain('data-ember-theme="firelight"')
    expect(html).toContain('feTurbulence')
    expect(html).toContain('Hello Noir')
  })

  it('marks 3x mega-burst columns on EmberCandleChart', () => {
    const ref = createRef<HTMLElement>()
    const html = renderToStaticMarkup(
      <EmberCandleChart
        data={[
          { id: '1', label: 'Mon', value: 1000, baseline: 1000 },
          { id: '2', label: 'Tue', value: 3500, baseline: 1000 },
        ]}
        hoveredIndex={null}
        onHoverIndex={() => {}}
        containerRef={ref}
        onFlameAnchor={() => {}}
      />,
    )
    expect(html).toContain('data-mega-burst="true"')
    expect(html).toContain('ec-idle-spark-left')
  })

  it('renders CandleFireCanvas cleanly with screen compositing', () => {
    const html = renderToStaticMarkup(
      <CandleFireCanvas anchor={null} cardWidth={340} cardHeight={300} />,
    )
    expect(html).toContain('mix-blend-screen')
  })

  it('renders EmberProgressRail with accessible progressbar semantics', () => {
    const html = renderToStaticMarkup(
      <EmberProgressRail label="Impressions" value={250_000} target={500_000} />,
    )
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('250K')
    expect(html).toContain('500K')
  })
})
