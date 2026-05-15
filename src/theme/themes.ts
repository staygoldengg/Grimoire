import { tokens } from './tokens';

export const themes = {
  omniveraDefault: {
    name: 'Omnivera Default',
    accent: tokens.colors.ritualPurple,
    secondaryAccent: tokens.colors.arcaneGold,
  },
  goldRitual: {
    name: 'Gold Ritual',
    accent: '#d7a53b',
    secondaryAccent: '#8b52ff',
  },
  voidViolet: {
    name: 'Void Violet',
    accent: '#6f3dff',
    secondaryAccent: '#d7b1ff',
  },
  tournamentDark: {
    name: 'Tournament Dark',
    accent: '#4dcb84',
    secondaryAccent: '#f1c66f',
  },
} as const;

export type ThemeName = keyof typeof themes;