import { PlayerState, AvatarKey, FactionKey, InventoryItem, Rarity } from './types';
import { REWARD_ITEMS } from './world';
import { getDayKey } from './questGenerator';

export function xpForLevel(level: number): number {
  return Math.round(100 * Math.pow(level, 1.5));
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

export function applyXp(player: PlayerState, xp: number): { player: PlayerState; leveledUp: boolean; newLevel: number } {
  let newPlayer = { ...player, xp: player.xp + xp };
  let leveledUp = false;
  while (newPlayer.xp >= newPlayer.xpToNext) {
    newPlayer.xp -= newPlayer.xpToNext;
    newPlayer.level += 1;
    newPlayer.xpToNext = xpForLevel(newPlayer.level + 1);
    leveledUp = true;
  }
  return { player: newPlayer, leveledUp, newLevel: newPlayer.level };
}

export function rollRewardItem(rarityBias: number = 0): InventoryItem | null {
  const rand = Math.random();
  const rarityRoll = rand + rarityBias;
  let pool = REWARD_ITEMS;
  if (rarityRoll > 0.85) pool = REWARD_ITEMS.filter((r) => r.rarity === 'legendary' || r.rarity === 'epic');
  else if (rarityRoll > 0.6) pool = REWARD_ITEMS.filter((r) => r.rarity === 'rare' || r.rarity === 'epic');
  else pool = REWARD_ITEMS.filter((r) => r.rarity === 'common' || r.rarity === 'rare');

  const base = pool[Math.floor(Math.random() * pool.length)] || REWARD_ITEMS[0];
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
      return { xpMult: 1, coinMult: 1, combatMult: 1, defenseMult: 1, discoveryBonus: 1 };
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
  const regenInterval = 5 * 60 * 1000; // 5 minutes per point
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
