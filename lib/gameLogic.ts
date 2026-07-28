import { PlayerState, AvatarKey, FactionKey, InventoryItem, Rarity } from './types';
import { REWARD_ITEMS } from './world';
import { getDayKey } from './questGenerator';

export function xpForLevel(level: number): number {
  return Math.round(100 * Math.pow(level, 1.5));
}

export const TITLE_MILESTONES: { level: number; title: string }[] = [
  { level: 1, title: 'Novice Explorer' },
  { level: 3, title: 'Trailblazer' },
  { level: 5, title: 'Cartographer' },
  { level: 8, title: 'Warden Initiate' },
  { level: 12, title: 'Atlas Seeker' },
  { level: 16, title: 'Void Walker' },
  { level: 20, title: 'World Shaper' },
  { level: 25, title: 'Chronarch' },
  { level: 30, title: 'Legend of Atlas' },
];

export function getTitlesForLevel(level: number): string[] {
  return TITLE_MILESTONES.filter((m) => level >= m.level).map((m) => m.title);
}

export function createNewPlayer(name: string, avatar: AvatarKey, faction: FactionKey): PlayerState {
  return {
    id: null,
    name,
    avatar,
    faction,
    level: 1,
    xp: 0,
    xpToNext: xpForLevel(2),
    coins: 100,
    gems: 5,
    questsCompleted: 0,
    discoveries: 0,
    energy: 100,
    maxEnergy: 100,
    lastEnergyAt: Date.now(),
    lastDailyAt: null,
    dailyStreak: 0,
    inventory: [],
    skills: [
      { id: 'strike', name: 'Atlas Strike', level: 1, maxLevel: 10 },
      { id: 'shield', name: 'Warden Shield', level: 1, maxLevel: 10 },
      { id: 'insight', name: 'Deep Insight', level: 1, maxLevel: 10 },
    ],
    titles: ['Novice Explorer'],
    activeTitle: 'Novice Explorer',
    createdAt: Date.now(),
  };
}

export function applyXp(player: PlayerState, xp: number): { player: PlayerState; leveledUp: boolean; newLevel: number; newTitles: string[] } {
  let newPlayer = { ...player, xp: player.xp + xp };
  let leveledUp = false;
  while (newPlayer.xp >= newPlayer.xpToNext) {
    newPlayer.xp -= newPlayer.xpToNext;
    newPlayer.level += 1;
    newPlayer.xpToNext = xpForLevel(newPlayer.level + 1);
    leveledUp = true;
  }

  // Check for new titles
  const earnedTitles = getTitlesForLevel(newPlayer.level);
  const existingSet = new Set(newPlayer.titles);
  const newTitles: string[] = [];
  for (const t of earnedTitles) {
    if (!existingSet.has(t)) {
      newTitles.push(t);
      newPlayer.titles.push(t);
    }
  }

  return { player: newPlayer, leveledUp, newLevel: newPlayer.level, newTitles };
}

export function rollRewardItem(rarityBias: number = 0): InventoryItem | null {
  const rand = Math.random();
  const rarityRoll = rand + rarityBias;
  let pool = REWARD_ITEMS;
  if (rarityRoll > 0.85) pool = REWARD_ITEMS.filter((r) => r.rarity === 'legendary' || r.rarity === 'epic');
  else if (rarityRoll > 0.6) pool = REWARD_ITEMS.filter((r) => r.rarity === 'rare' || r.rarity === 'epic');
  else pool = REWARD_ITEMS.filter((r) => r.rarity === 'common' || r.rarity === 'rare');

  if (pool.length === 0) pool = REWARD_ITEMS;
  const base = pool[Math.floor(Math.random() * pool.length)];
  return {
    id: `${base.name}-${Date.now()}`,
    name: base.name,
    rarity: base.rarity as Rarity,
    count: 1,
    icon: base.icon,
  };
}

export function addItemToInventory(player: PlayerState, item: InventoryItem): PlayerState {
  const existing = player.inventory.find((i) => i.name === item.name);
  if (existing) {
    return {
      ...player,
      inventory: player.inventory.map((i) =>
        i.name === item.name ? { ...i, count: i.count + 1 } : i
      ),
    };
  }
  return { ...player, inventory: [...player.inventory, item] };
}

export function sellItem(player: PlayerState, itemId: string): { player: PlayerState; coins: number } {
  const item = player.inventory.find((i) => i.id === itemId);
  if (!item) return { player, coins: 0 };
  const sellValue: Record<Rarity, number> = { common: 10, rare: 30, epic: 75, legendary: 200 };
  const coins = sellValue[item.rarity];
  let newInventory: InventoryItem[];
  if (item.count > 1) {
    newInventory = player.inventory.map((i) =>
      i.id === itemId ? { ...i, count: i.count - 1 } : i
    );
  } else {
    newInventory = player.inventory.filter((i) => i.id !== itemId);
  }
  return {
    player: { ...player, inventory: newInventory, coins: player.coins + coins },
    coins,
  };
}

export function getAvatarBonus(avatar: AvatarKey): { xpMult: number; coinMult: number; combatMult: number; defenseMult: number; discoveryBonus: number } {
  switch (avatar) {
    case 'scholar':
      return { xpMult: 1.2, coinMult: 1, combatMult: 1, defenseMult: 1, discoveryBonus: 0 };
    case 'guardian':
      return { xpMult: 1, coinMult: 1, combatMult: 1, defenseMult: 0.75, discoveryBonus: 0 };
    case 'scout':
      return { xpMult: 1, coinMult: 1, combatMult: 1.25, defenseMult: 1, discoveryBonus: 0 };
    case 'explorer':
    default:
      return { xpMult: 1, coinMult: 1.15, combatMult: 1, defenseMult: 1, discoveryBonus: 1 };
  }
}

export function canClaimDaily(player: PlayerState): boolean {
  if (!player.lastDailyAt) return true;
  const today = getDayKey();
  const last = getDayKey(new Date(player.lastDailyAt));
  return today !== last;
}

export function regenerateEnergy(player: PlayerState): PlayerState {
  const now = Date.now();
  const elapsed = now - player.lastEnergyAt;
  const regenInterval = 2 * 60 * 1000; // 2 minutes per point
  const points = Math.floor(elapsed / regenInterval);
  if (points <= 0) return player;
  const newEnergy = Math.min(player.maxEnergy, player.energy + points);
  return {
    ...player,
    energy: newEnergy,
    lastEnergyAt: newEnergy >= player.maxEnergy ? now : player.lastEnergyAt + points * regenInterval,
  };
}

export function getDailyReward(streak: number): { coins: number; gems: number; item: boolean } {
  const base = 50 + streak * 10;
  const gems = streak >= 3 ? Math.floor(streak / 3) : 0;
  return { coins: base, gems, item: streak >= 5 };
}

export function getSellValue(rarity: Rarity): number {
  const map: Record<Rarity, number> = { common: 10, rare: 30, epic: 75, legendary: 200 };
  return map[rarity];
}
