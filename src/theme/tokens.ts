export const tokens = {
  colors: {
    obsidian: '#08050f',
    midnight: '#120a1d',
    charcoal: '#170e24',
    ritualPurple: '#8b52ff',
    voidViolet: '#b25cff',
    arcaneGold: '#f1c66f',
    paleText: '#f8f1ff',
    mutedLavender: '#b8a7d7',
    success: '#69d79b',
    warning: '#f2b65a',
    danger: '#f0707f',
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 18,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 14,
    md: 18,
    lg: 24,
    xl: 32,
  },
  shadow: {
    panel: '0 24px 60px rgba(0,0,0,0.45)',
    glow: '0 0 40px rgba(139,82,255,0.24)',
  },
  typography: {
    display: 'Georgia, Times New Roman, serif',
    body: 'Segoe UI Variable, Segoe UI, sans-serif',
    mono: 'Consolas, Cascadia Code, monospace',
  },
  transitions: {
    quick: '160ms ease',
    smooth: '240ms ease',
  },
} as const;

export type ThemeTokens = typeof tokens;