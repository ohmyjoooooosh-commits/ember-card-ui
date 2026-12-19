# ember-card-ui

零臃肿依赖的 **React 19 + TypeScript + Tailwind CSS v4** 高质感卡片 UI 原语与物理光影引擎库。

不依赖任何重型组件框架或粒子库（无 shadcn、无 Framer Motion、无 Three.js、无 tsParticles），全部视觉材质、单调样条波浪、Canvas 2D 加法火焰/点光源物理和 2.5D 角色微动效均从零手写沉淀，开箱即用于数据看板、Chrome 扩展、创作者卡片与桌面小组件。

## 核心设计原则

1. **只亮不暗（Luminous-Only Hover）**：悬停交互只叠加高光与次表面散射体积感，绝不把发光体压暗成浑浊深色。
2. **像素级物理光影（Real Point-Light Propagation）**：火焰根部锁定 DOM 烛芯真实像素坐标，光晕以加法混色（`lighter` + `mix-blend-screen`）按平方反比向四周扩散，而非写死的静态圆形滤镜。
3. **静息零功耗（0% Idle CPU）**：Canvas `requestAnimationFrame` 在无悬停且火花熄灭后自动挂起；默认兼容 `prefers-reduced-motion`。
4. **纯粹解耦（Zero Business Logic）**：全部组件仅接收标准数值、坐标与主题 Token，不绑定任何业务数据结构。

## 包含原语（Primitives）

| 模块 | 文件 | 职责 |
| :--- | :--- | :--- |
| **`NoirCardSurface`** | `src/primitives/NoirCardSurface.tsx` | 黑曜石/暗房卡片画布、径向氛围光层、SVG `feTurbulence` 电影胶片噪点 |
| **`CandleFireCanvas`** | `src/primitives/CandleFireCanvas.tsx` | 零依赖 Canvas 2D 物理火焰、3× 爆燃火花（空气阻力 + 色温冷却）、平方反比点光源 |
| **`EmberCandleChart`** | `src/primitives/EmberCandleChart.tsx` | 全宽液态金均线波浪 + 静息光柱 + 悬停半透明发光圆柱蜡烛 + 3× 爆燃自动触发 |
| **`EmberProgressRail`** | `src/primitives/EmberProgressRail.tsx` | 3px 极细发光进度光丝、等宽数字对齐与主题光晕 |
| **`ParallaxStage`** | `src/primitives/ParallaxStage.tsx` | 2.5D 鼠标视差舞台、底部无边界渐隐羽化、像素级眨眼眼睑、SVG 流动烟雾与点击弹簧摇晃 |
| **`CARD_THEMES`** | `src/themes/presets.ts` | 5 套主题 Token：`firelight` / `darkroom` / `aurora` / `amber` / `obsidian` |
| **`waveGeometry`** | `src/utils/waveGeometry.ts` | 纯数学 Fritsch-Carlson 单调三次样条与实时流态位移算法 |

## 快速启动（本地交互实验室）

```bash
npm install
npm run dev
```

打开本地地址即可实时切换 5 套主题，悬停普通/突破/3× 爆燃光柱体验火焰与点光源物理效果。

## 最小使用示例

```tsx
import { useMemo, useRef, useState } from 'react'
import {
  NoirCardSurface,
  EmberCandleChart,
  CandleFireCanvas,
  EmberProgressRail,
  type CandleFlameAnchor,
} from 'ember-card-ui'
import 'ember-card-ui/styles.css'

export function MetricCard() {
  const cardRef = useRef<HTMLElement | null>(null)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [anchor, setAnchor] = useState<CandleFlameAnchor | null>(null)
  const [size, setSize] = useState({ w: 360, h: 320 })

  const handleAnchor = useMemo(
    () => (next: CandleFlameAnchor | null, s?: { w: number; h: number }) => {
      setAnchor(next)
      if (s) setSize(s)
    },
    [],
  )

  return (
    <NoirCardSurface ref={cardRef} theme="firelight" className="w-[360px] p-4">
      <EmberCandleChart
        data={[
          { id: 'mon', label: 'Mon', value: 2100, baseline: 2500 },
          { id: 'tue', label: 'Tue', value: 9200, baseline: 2500 }, // >= 3x triggers mega-burst
        ]}
        hoveredIndex={hoveredIdx}
        onHoverIndex={setHoveredIdx}
        containerRef={cardRef}
        onFlameAnchor={handleAnchor}
      />
      <EmberProgressRail label="Monthly Goal" value={342_000} target={500_000} className="mt-4" />
      <CandleFireCanvas anchor={anchor} cardWidth={size.w} cardHeight={size.h} />
    </NoirCardSurface>
  )
}
```

## 校验与构建

```bash
npm run typecheck   # TypeScript 严格模式检查
npm test            # Vitest 单元测试与原语渲染校验
npm run build       # 构建 ESM 组件库 (dist/lib) 与交互实验室 (dist/demo)
```

## License

MIT
