import { Quest, QuestType, Enemy, EnemyTier, Puzzle, Rarity } from './types';
import { WORLD_LOCATIONS, QUEST_TEMPLATES, ENEMY_POOL, PUZZLE_POOL } from './world';

// Deterministic pseudo-random based on a seed string.
function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

function makeEnemy(difficulty: number, rand: () => number): Enemy {
  const pool = ENEMY_POOL.filter((e) => {
    if (difficulty <= 2) return e.tier === 'minor';
    if (difficulty <= 4) return e.tier === 'minor' || e.tier === 'major';
    if (difficulty <= 7) return e.tier === 'major' || e.tier === 'elite';
    return e.tier === 'elite' || e.tier === 'boss';
  });
  const base = pick(pool, rand);
  const tier = base.tier as EnemyTier;
  const tierMult = tier === 'minor' ? 1 : tier === 'major' ? 1.5 : tier === 'elite' ? 2.2 : 3.5;
  const hp = Math.round(40 * tierMult * (1 + difficulty * 0.15));
  return {
    name: base.name,
    tier,
    hp,
    maxHp: hp,
    attack: Math.round(8 * tierMult * (1 + difficulty * 0.12)),
    defense: Math.round(3 * tierMult * (1 + difficulty * 0.1)),
    icon: base.icon,
  };
}

function makePuzzle(rand: () => number): Puzzle {
  return pick(PUZZLE_POOL, rand);
}

export function generateDailyQuests(playerName: string, level: number, dayKey: string, count = 4): Quest[] {
  const seed = `${playerName}:${dayKey}`;
  const rand = seededRandom(seed);
  const quests: Quest[] = [];

  for (let i = 0; i < count; i++) {
    const loc = pick(WORLD_LOCATIONS, rand);
    const template = pick(QUEST_TEMPLATES, rand);
    const difficulty = Math.max(1, Math.min(10, Math.round(1 + rand() * 3 + level / 8)));
    const xpReward = 50 * difficulty + Math.round(rand() * 30);
    const coinReward = 20 * difficulty + Math.round(rand() * 20);
    const gemChance = rand();
    const gemReward = gemChance > 0.6 ? Math.max(1, Math.round(difficulty / 2)) : 0;

    let enemy: Enemy | null = null;
    let puzzle: Puzzle | null = null;

    if (template.type === 'combat') {
      enemy = makeEnemy(difficulty, rand);
    } else if (template.type === 'puzzle') {
      puzzle = makePuzzle(rand);
    } else if (template.type === 'rescue' || template.type === 'discovery') {
      // 40% chance of an encounter on rescue/discovery
      if (rand() > 0.6) enemy = makeEnemy(difficulty, rand);
    }

    const title = template.title.replace('{loc}', loc.name);
    const desc = template.desc.replace('{loc}', loc.name);

    quests.push({
      id: `${dayKey}-${i}`,
      title,
      description: desc,
      type: template.type as QuestType,
      difficulty,
      locationId: loc.id,
      xpReward,
      coinReward,
      gemReward,
      enemy,
      puzzle,
      completed: false,
      flavor: template.flavor,
    });
  }

  return quests;
}

export function getDayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}
