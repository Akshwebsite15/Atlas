import { AvatarKey, FactionKey, Rarity } from './types';

export const AVATARS: { key: AvatarKey; label: string; emoji: string; blurb: string }[] = [
  { key: 'explorer', label: 'Explorer', emoji: '🧭', blurb: 'Balanced adventurer. Extra discovery rewards.' },
  { key: 'scholar', label: 'Scholar', emoji: '📜', blurb: 'Master of puzzles. Bonus XP from quests.' },
  { key: 'guardian', label: 'Guardian', emoji: '🛡️', blurb: 'Sturdy fighter. Takes less damage in combat.' },
  { key: 'scout', label: 'Scout', emoji: '🏹', blurb: 'Swift hunter. Deals extra damage in combat.' },
];

export const FACTIONS: { key: FactionKey; label: string; emoji: string; blurb: string; color: string }[] = [
  { key: 'wardens', label: 'The Wardens', emoji: '🌐', blurb: 'Protectors of the Atlas. Defend the living world.', color: '#10b981' },
  { key: 'pathfinders', label: 'Pathfinders', emoji: '🧭', blurb: 'Chart the unknown. Push beyond every frontier.', color: '#3b82f6' },
  { key: 'voidhand', label: 'The Voidhand', emoji: '🌀', blurb: 'Embrace the anomaly. Bend reality to your will.', color: '#f43f5e' },
];

export const RARITY_COLORS: Record<Rarity, string> = {
  common: '#94a3b8',
  rare: '#3b82f6',
  epic: '#a855f7',
  legendary: '#f59e0b',
};

export const RARITY_GLOW: Record<Rarity, string> = {
  common: 'rgba(148,163,184,0.25)',
  rare: 'rgba(59,130,246,0.35)',
  epic: 'rgba(168,85,247,0.4)',
  legendary: 'rgba(245,158,11,0.5)',
};

export const THEME = {
  bg: '#0a0e1a',
  bgElevated: '#131829',
  bgCard: '#1a2036',
  border: '#2a3354',
  borderActive: '#3b82f6',
  text: '#e8ecf4',
  textDim: '#8893b3',
  textMuted: '#5a6788',
  primary: '#3b82f6',
  primaryDim: '#1e40af',
  accent: '#06b6d4',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  gold: '#fbbf24',
};
