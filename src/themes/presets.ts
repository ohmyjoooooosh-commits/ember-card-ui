export type CardThemeId = 'firelight' | 'darkroom' | 'aurora' | 'amber' | 'obsidian'

export interface CardThemePreset {
  id: CardThemeId
  name: string
  englishName: string
  tagline: string
  swatch: string
  /** Atmospheric radial light wash rendered behind card content */
  atmosphereBg: string
  /** Outer border & container background classes */
  surfaceClass: string
  /** Primary accent color (hex) */
  accentHex: string
  /** Secondary highlight color (hex) */
  highlightHex: string
  /** Wave gradient top & bottom fill */
  waveFillTop: string
  waveFillBottom: string
  /** Progress rail gradient */
  railGradient: string
  railGlow: string
  /** Whether monospace tabular display fits this theme best */
  useMono: boolean
}

export const CARD_THEMES: Record<CardThemeId, CardThemePreset> = {
  firelight: {
    id: 'firelight',
    name: '暗夜火光',
    englishName: 'Noir Firelight',
    tagline: '黑曜石底色、胶片噪点与暖金烛火，电影感层次光影',
    swatch: 'linear-gradient(135deg, #FF9D42 0%, #E85D2A 52%, #1A1410 100%)',
    atmosphereBg:
      'radial-gradient(circle at 72% 32%, rgba(244, 146, 56, 0.24) 0%, rgba(196, 76, 30, 0.08) 42%, transparent 72%), radial-gradient(circle at 12% 18%, rgba(56, 130, 224, 0.08) 0%, transparent 48%), linear-gradient(180deg, #12100E 0%, #090807 100%)',
    surfaceClass:
      'border-[#F4A950]/[0.18] bg-[#0A0908] text-[#F6EFE6] shadow-[inset_0_1px_0_rgba(255,228,186,0.12),0_20px_44px_-22px_rgba(0,0,0,0.95)]',
    accentHex: '#F4A950',
    highlightHex: '#FFE5B0',
    waveFillTop: 'rgba(244, 169, 80, 0.20)',
    waveFillBottom: 'rgba(232, 100, 48, 0)',
    railGradient: 'linear-gradient(90deg, #C84B24 0%, #F4A950 62%, #FFE2A8 100%)',
    railGlow: '0 0 8px rgba(244, 169, 80, 0.5)',
    useMono: false,
  },
  darkroom: {
    id: 'darkroom',
    name: '暗房微光',
    englishName: 'Darkroom Glass',
    tagline: '极简黑曜玻璃与冷蓝海平面，克制的原生暗房质感',
    swatch: 'linear-gradient(135deg, #1D9BF0 0%, #00BA7C 100%)',
    atmosphereBg:
      'radial-gradient(circle at 50% 42%, rgba(29, 155, 240, 0.20) 0%, rgba(0, 186, 124, 0.07) 42%, transparent 72%), linear-gradient(180deg, #121316 0%, #0A0B0D 100%)',
    surfaceClass:
      'border-white/[0.10] bg-[#101012] text-[#EFF3F4] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_18px_40px_-20px_rgba(0,0,0,0.9)]',
    accentHex: '#1D9BF0',
    highlightHex: '#7DD3FC',
    waveFillTop: 'rgba(29, 155, 240, 0.18)',
    waveFillBottom: 'rgba(29, 155, 240, 0)',
    railGradient: 'linear-gradient(90deg, #1D9BF0 0%, #38BDF8 100%)',
    railGlow: '0 0 8px rgba(29, 155, 240, 0.45)',
    useMono: false,
  },
  aurora: {
    id: 'aurora',
    name: '极光氛围',
    englishName: 'Aurora Mist',
    tagline: '紫青绿径向极光晕染与通透亮边，为高光时刻而生',
    swatch: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 55%, #10B981 100%)',
    atmosphereBg:
      'radial-gradient(circle at 48% 40%, rgba(139, 92, 246, 0.26) 0%, rgba(56, 189, 248, 0.15) 42%, rgba(16, 185, 129, 0.06) 64%, transparent 78%), linear-gradient(145deg, #161124 0%, #0D1926 52%, #0A1F1C 100%)',
    surfaceClass:
      'border-[#38BDF8]/25 bg-[#0D1420] text-[#F8FAFC] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_16px_36px_-16px_rgba(56,189,248,0.28)]',
    accentHex: '#38BDF8',
    highlightHex: '#A5F3FC',
    waveFillTop: 'rgba(139, 92, 246, 0.22)',
    waveFillBottom: 'rgba(6, 182, 212, 0)',
    railGradient: 'linear-gradient(90deg, #8B5CF6 0%, #38BDF8 55%, #34D399 100%)',
    railGlow: '0 0 10px rgba(56, 189, 248, 0.5)',
    useMono: false,
  },
  amber: {
    id: 'amber',
    name: '工业终端',
    englishName: 'Braun Amber',
    tagline: '哑光炭黑精密刻度与钨丝琥珀光，硬核桌面仪表盘',
    swatch: 'linear-gradient(135deg, #FF5500 0%, #F59E0B 100%)',
    atmosphereBg:
      'radial-gradient(circle at 52% 42%, rgba(245, 158, 11, 0.22) 0%, rgba(234, 88, 12, 0.08) 44%, transparent 74%), linear-gradient(180deg, #171513 0%, #100F0D 100%)',
    surfaceClass:
      'border-[#F59E0B]/25 bg-[#141311] text-[#FAFAF9] shadow-[inset_0_1px_0_rgba(245,158,11,0.12),0_18px_38px_-18px_rgba(0,0,0,0.9)]',
    accentHex: '#F59E0B',
    highlightHex: '#FDE68A',
    waveFillTop: 'rgba(245, 158, 11, 0.20)',
    waveFillBottom: 'rgba(245, 158, 11, 0)',
    railGradient: 'linear-gradient(90deg, #EA580C 0%, #F59E0B 100%)',
    railGlow: '0 0 8px rgba(245, 158, 11, 0.5)',
    useMono: true,
  },
  obsidian: {
    id: 'obsidian',
    name: '黑金成就',
    englishName: 'Obsidian Gold',
    tagline: '纯黑哑光烫金与香槟微光，专为里程碑突破而铸',
    swatch: 'linear-gradient(135deg, #F5D98E 0%, #B48A2C 100%)',
    atmosphereBg:
      'radial-gradient(circle at 50% 42%, rgba(229, 193, 88, 0.24) 0%, rgba(180, 138, 44, 0.08) 44%, transparent 74%), linear-gradient(180deg, #12100C 0%, #0A0907 100%)',
    surfaceClass:
      'border-[#D4AF37]/30 bg-[#0E0C09] text-[#FAF6EE] shadow-[inset_0_1px_0_rgba(245,217,142,0.16),0_16px_34px_-16px_rgba(212,175,55,0.28)]',
    accentHex: '#E5C158',
    highlightHex: '#FEF08A',
    waveFillTop: 'rgba(229, 193, 88, 0.20)',
    waveFillBottom: 'rgba(229, 193, 88, 0)',
    railGradient: 'linear-gradient(90deg, #B48A2C 0%, #E5C158 55%, #FEF08A 100%)',
    railGlow: '0 0 10px rgba(229, 193, 88, 0.5)',
    useMono: false,
  },
}

export const CARD_THEME_ORDER: CardThemeId[] = [
  'firelight',
  'darkroom',
  'aurora',
  'amber',
  'obsidian',
]
