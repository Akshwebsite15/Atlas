export type AvatarKey = 'explorer' | 'scholar' | 'guardian' | 'scout';
export type FactionKey = 'wardens' | 'pathfinders' | 'voidhand';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type QuestType = 'combat' | 'puzzle' | 'discovery' | 'rescue' | 'collection';
export type EnemyTier = 'minor' | 'major' | 'elite' | 'boss';

export interface PlayerState {
  id: string | null;
  name: string;
  avatar: AvatarKey;
  faction: FactionKey;
  level: number;
  xp: number;
  xpToNext: number;
  coins: number;
  gems: number;
  questsCompleted: number;
  discoveries: number;
  energy: number;
  maxEnergy: number;
  lastEnergyAt: number;
  lastDailyAt: number | null;
  dailyStreak: number;
  inventory: InventoryItem[];
  skills: SkillState[];
  titles: string[];
  activeTitle: string;
  createdAt: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  rarity: Rarity;
  count: number;
  icon: string;
}

export interface SkillState {
  id: string;
  name: string;
  level: number;
  maxLevel: number;
}

export interface WorldLocation {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: Rarity;
  discovered: boolean;
  type: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: QuestType;
  difficulty: number;
  locationId: string;
  xpReward: number;
  coinReward: number;
  gemReward: number;
  enemy: Enemy | null;
  puzzle: Puzzle | null;
  completed: boolean;
  flavor: string;
}

export interface Enemy {
  name: string;
  tier: EnemyTier;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  icon: string;
}

export interface Puzzle {
  question: string;
  options: string[];
  answerIndex: number;
}

export interface LeaderboardEntry {
  id: string;
  player_name: string;
  level: number;
  xp: number;
  coins: number;
  gems: number;
  quests_completed: number;
  discoveries: number;
  avatar: string;
  faction: string;
}
