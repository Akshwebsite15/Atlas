import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { PlayerState, Quest, WorldLocation, LeaderboardEntry } from '../lib/types';
import { createNewPlayer, regenerateEnergy, applyXp, rollRewardItem, addItemToInventory, getAvatarBonus, canClaimDaily, getDailyReward } from '../lib/gameLogic';
import { loadPlayer, savePlayer, loadDiscoveredLocations, saveDiscoveredLocations } from '../lib/storage';
import { WORLD_LOCATIONS } from '../lib/world';
import { generateDailyQuests, getDayKey } from '../lib/questGenerator';
import { supabase } from '../lib/supabase';

interface GameContextValue {
  player: PlayerState | null;
  quests: Quest[];
  locations: WorldLocation[];
  leaderboard: LeaderboardEntry[];
  leaderboardRank: number | null;
  loading: boolean;
  error: string | null;
  createPlayer: (name: string, avatar: PlayerState['avatar'], faction: PlayerState['faction']) => void;
  completeQuest: (questId: string) => { success: boolean; message: string; rewards?: any };
  discoverLocation: (locationId: string) => void;
  claimDaily: () => { success: boolean; message: string; rewards?: any };
  refreshLeaderboard: () => Promise<void>;
  syncToLeaderboard: () => Promise<void>;
  spendCoins: (amount: number) => boolean;
  upgradeSkill: (skillId: string) => boolean;
}

const GameContext = createContext<GameContextValue | null>(null);

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [locations, setLocations] = useState<WorldLocation[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardRank, setLeaderboardRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize
  useEffect(() => {
    (async () => {
      const saved = await loadPlayer();
      const discovered = await loadDiscoveredLocations();

      const locs: WorldLocation[] = WORLD_LOCATIONS.map((l) => ({
        ...l,
        discovered: discovered.includes(l.id),
      }));
      setLocations(locs);

      if (saved) {
        const regen = regenerateEnergy(saved);
        setPlayer(regen);
        const dayKey = getDayKey();
        const lastDayKey = saved.lastDailyAt ? getDayKey(new Date(saved.lastDailyAt)) : null;
        if (dayKey !== lastDayKey) {
          const newQuests = generateDailyQuests(saved.name, saved.level, dayKey);
          setQuests(newQuests);
        } else {
          setQuests(generateDailyQuests(saved.name, saved.level, dayKey));
        }
      }
      setLoading(false);
    })();
  }, []);

  // Auto-save player
  useEffect(() => {
    if (player) savePlayer(player);
  }, [player]);

  // Energy regen timer
  useEffect(() => {
    if (!player) return;
    const interval = setInterval(() => {
      setPlayer((p) => (p ? regenerateEnergy(p) : p));
    }, 30000);
    return () => clearInterval(interval);
  }, [player !== null]);

  const createPlayer = useCallback(async (name: string, avatar: PlayerState['avatar'], faction: PlayerState['faction']) => {
    const np = createNewPlayer(name, avatar, faction);
    // Register on leaderboard
    try {
      const { data, error } = await supabase
        .from('atlas_players')
        .insert({
          player_name: name,
          level: 1,
          xp: 0,
          coins: 100,
          gems: 5,
          quests_completed: 0,
          discoveries: 0,
          avatar,
          faction,
        })
        .select()
        .single();
      if (!error && data) {
        np.id = data.id;
      }
    } catch {
      // Name might be taken; proceed with local player only
    }
    setPlayer(np);
    const dayKey = getDayKey();
    setQuests(generateDailyQuests(name, 1, dayKey));
  }, []);

  const syncToLeaderboard = useCallback(async () => {
    if (!player || !player.id) return;
    try {
      await supabase
        .from('atlas_players')
        .update({
          level: player.level,
          xp: player.xp,
          coins: player.coins,
          gems: player.gems,
          quests_completed: player.questsCompleted,
          discoveries: player.discoveries,
          avatar: player.avatar,
          faction: player.faction,
          updated_at: new Date().toISOString(),
        })
        .eq('id', player.id);
    } catch {
      // best-effort
    }
  }, [player]);

  // Debounced sync
  const debouncedSync = useCallback(() => {
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      syncToLeaderboard();
    }, 3000);
  }, [syncToLeaderboard]);

  const completeQuest = useCallback((questId: string) => {
    if (!player) return { success: false, message: 'No player' };
    const quest = quests.find((q) => q.id === questId);
    if (!quest || quest.completed) return { success: false, message: 'Quest not available' };

    if (player.energy < 10) return { success: false, message: 'Not enough energy! Wait to regenerate.' };

    const bonus = getAvatarBonus(player.avatar);
    const xpGained = Math.round(quest.xpReward * bonus.xpMult);
    const coinsGained = Math.round(quest.coinReward * bonus.coinMult);
    const gemsGained = quest.gemReward;

    let updated = { ...player, energy: player.energy - 10, questsCompleted: player.questsCompleted + 1 };
    updated = { ...updated, coins: updated.coins + coinsGained, gems: updated.gems + gemsGained };

    const { player: leveledPlayer, leveledUp } = applyXp(updated, xpGained);
    updated = leveledPlayer;

    // Roll a reward item
    const item = rollRewardItem(quest.difficulty * 0.05);
    if (item) updated = addItemToInventory(updated, item);

    setPlayer(updated);
    setQuests((qs) => qs.map((q) => (q.id === questId ? { ...q, completed: true } : q)));
    debouncedSync();

    return {
      success: true,
      message: leveledUp ? `Level Up! You reached level ${updated.level}!` : 'Quest complete!',
      rewards: { xp: xpGained, coins: coinsGained, gems: gemsGained, item },
    };
  }, [player, quests, debouncedSync]);

  const discoverLocation = useCallback((locationId: string) => {
    if (!player) return;
    const loc = locations.find((l) => l.id === locationId);
    if (!loc || loc.discovered) return;

    const bonus = getAvatarBonus(player.avatar);
    const discoveryXp = 30 + (loc.rarity === 'legendary' ? 100 : loc.rarity === 'epic' ? 60 : loc.rarity === 'rare' ? 40 : 20);
    const discoveryCoins = 15 + (loc.rarity === 'legendary' ? 50 : loc.rarity === 'epic' ? 30 : loc.rarity === 'rare' ? 20 : 10);

    let updated = { ...player, discoveries: player.discoveries + 1, coins: player.coins + discoveryCoins };
    const { player: leveledPlayer } = applyXp(updated, discoveryXp + bonus.discoveryBonus * 20);
    updated = leveledPlayer;

    setPlayer(updated);
    setLocations((ls) => ls.map((l) => (l.id === locationId ? { ...l, discovered: true } : l)));
    saveDiscoveredLocations([...locations.filter((l) => l.discovered).map((l) => l.id), locationId]);
    debouncedSync();
  }, [player, locations, debouncedSync]);

  const claimDaily = useCallback(() => {
    if (!player) return { success: false, message: 'No player' };
    if (!canClaimDaily(player)) return { success: false, message: 'Already claimed today. Come back tomorrow!' };

    const newStreak = player.lastDailyAt && getDayKey(new Date(player.lastDailyAt)) === getDayKey(new Date(Date.now() - 86400000))
      ? player.dailyStreak + 1
      : 1;
    const reward = getDailyReward(newStreak);

    let updated: PlayerState = { ...player, coins: player.coins + reward.coins, gems: player.gems + reward.gems, dailyStreak: newStreak, lastDailyAt: Date.now() };
    if (reward.item) {
      const item = rollRewardItem(0.3);
      if (item) updated = addItemToInventory(updated, item);
    }

    setPlayer(updated);
    debouncedSync();

    return {
      success: true,
      message: `Daily reward claimed! ${reward.coins} coins${reward.gems ? `, ${reward.gems} gems` : ''}${newStreak > 1 ? `, ${newStreak} day streak!` : ''}`,
      rewards: reward,
    };
  }, [player, debouncedSync]);

  const refreshLeaderboard = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('atlas_players')
        .select('*')
        .order('xp', { ascending: false })
        .limit(50);
      if (error) throw error;
      setLeaderboard((data as LeaderboardEntry[]) || []);

      if (player?.id) {
        const rank = ((data as LeaderboardEntry[]) || []).findIndex((e) => e.id === player.id);
        setLeaderboardRank(rank >= 0 ? rank + 1 : null);
      }
    } catch (e: any) {
      setError('Could not load leaderboard');
    }
  }, [player?.id]);

  const spendCoins = useCallback((amount: number): boolean => {
    if (!player || player.coins < amount) return false;
    setPlayer({ ...player, coins: player.coins - amount });
    return true;
  }, [player]);

  const upgradeSkill = useCallback((skillId: string): boolean => {
    if (!player) return false;
    const skill = player.skills.find((s) => s.id === skillId);
    if (!skill || skill.level >= skill.maxLevel) return false;
    const cost = skill.level * 50;
    if (player.coins < cost) return false;
    setPlayer({
      ...player,
      coins: player.coins - cost,
      skills: player.skills.map((s) => (s.id === skillId ? { ...s, level: s.level + 1 } : s)),
    });
    return true;
  }, [player]);

  return (
    <GameContext.Provider
      value={{
        player,
        quests,
        locations,
        leaderboard,
        leaderboardRank,
        loading,
        error,
        createPlayer,
        completeQuest,
        discoverLocation,
        claimDaily,
        refreshLeaderboard,
        syncToLeaderboard,
        spendCoins,
        upgradeSkill,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
