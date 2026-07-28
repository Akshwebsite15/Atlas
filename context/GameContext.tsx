import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { PlayerState, Quest, WorldLocation, LeaderboardEntry, InventoryItem } from '../lib/types';
import { createNewPlayer, regenerateEnergy, applyXp, rollRewardItem, addItemToInventory, getAvatarBonus, canClaimDaily, getDailyReward, sellItem as sellItemLogic } from '../lib/gameLogic';
import { loadPlayer, savePlayer, loadDiscoveredLocations, saveDiscoveredLocations, loadCompletedQuests, saveCompletedQuests } from '../lib/storage';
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
  createPlayer: (name: string, avatar: PlayerState['avatar'], faction: PlayerState['faction']) => Promise<{ success: boolean; error?: string }>;
  completeQuest: (questId: string) => { success: boolean; message: string; rewards?: any; newTitles?: string[] };
  discoverLocation: (locationId: string) => void;
  claimDaily: () => { success: boolean; message: string; rewards?: any };
  refreshLeaderboard: () => Promise<void>;
  syncToLeaderboard: () => Promise<void>;
  spendCoins: (amount: number) => boolean;
  spendGems: (amount: number) => boolean;
  refillEnergyWithGems: () => boolean;
  exchangeGemForCoins: () => boolean;
  upgradeSkill: (skillId: string) => boolean;
  sellItem: (itemId: string) => { success: boolean; coins: number };
  equipTitle: (title: string) => void;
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
  const completedQuestsRef = useRef<string[]>([]);

  // Initialize
  useEffect(() => {
    (async () => {
      const saved = await loadPlayer();
      const discovered = await loadDiscoveredLocations();
      const completedQuestIds = await loadCompletedQuests();
      completedQuestsRef.current = completedQuestIds;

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
        const todayQuests = generateDailyQuests(saved.name, saved.level, dayKey);
        // Mark quests completed if they match persisted IDs (same day)
        if (dayKey === lastDayKey) {
          const completedSet = new Set(completedQuestIds);
          const restored = todayQuests.map((q) =>
            completedSet.has(q.id) ? { ...q, completed: true } : q
          );
          setQuests(restored);
        } else {
          // New day: clear old completed quests from storage
          completedQuestsRef.current = [];
          saveCompletedQuests([]);
          setQuests(todayQuests);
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
  }, [player === null]);

  const createPlayer = useCallback(async (name: string, avatar: PlayerState['avatar'], faction: PlayerState['faction']): Promise<{ success: boolean; error?: string }> => {
    const np = createNewPlayer(name, avatar, faction);
    try {
      const { data, error: insertError } = await supabase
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
      if (insertError) {
        if (insertError.code === '23505') {
          return { success: false, error: 'That name is already taken. Choose another.' };
        }
        return { success: false, error: 'Could not connect to the server. Try again.' };
      }
      if (data) {
        np.id = data.id;
      }
    } catch {
      return { success: false, error: 'Network error. Check your connection.' };
    }
    setPlayer(np);
    const dayKey = getDayKey();
    setQuests(generateDailyQuests(name, 1, dayKey));
    return { success: true };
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

    let updated: PlayerState = { ...player, energy: player.energy - 10, questsCompleted: player.questsCompleted + 1 };
    updated = { ...updated, coins: updated.coins + coinsGained, gems: updated.gems + gemsGained };

    const { player: leveledPlayer, leveledUp, newTitles } = applyXp(updated, xpGained);
    updated = leveledPlayer;

    const item = rollRewardItem(quest.difficulty * 0.05);
    if (item) updated = addItemToInventory(updated, item);

    setPlayer(updated);
    setQuests((qs) => qs.map((q) => (q.id === questId ? { ...q, completed: true } : q)));

    // Persist completed quest IDs
    const newCompleted = [...completedQuestsRef.current, questId];
    completedQuestsRef.current = newCompleted;
    saveCompletedQuests(newCompleted);

    debouncedSync();

    let message = 'Quest complete!';
    if (leveledUp) message = `Level Up! You reached level ${updated.level}!`;
    if (newTitles.length > 0) message += ` New title unlocked: ${newTitles.join(', ')}`;

    return {
      success: true,
      message,
      rewards: { xp: xpGained, coins: coinsGained, gems: gemsGained, item },
      newTitles,
    };
  }, [player, quests, debouncedSync]);

  const discoverLocation = useCallback((locationId: string) => {
    if (!player) return;
    const loc = locations.find((l) => l.id === locationId);
    if (!loc || loc.discovered) return;

    const bonus = getAvatarBonus(player.avatar);
    const discoveryXp = 30 + (loc.rarity === 'legendary' ? 100 : loc.rarity === 'epic' ? 60 : loc.rarity === 'rare' ? 40 : 20);
    const discoveryCoins = Math.round((15 + (loc.rarity === 'legendary' ? 50 : loc.rarity === 'epic' ? 30 : loc.rarity === 'rare' ? 20 : 10)) * bonus.coinMult);

    let updated: PlayerState = { ...player, discoveries: player.discoveries + 1, coins: player.coins + discoveryCoins };
    const { player: leveledPlayer } = applyXp(updated, discoveryXp + bonus.discoveryBonus * 20);
    updated = leveledPlayer;

    setPlayer(updated);
    setLocations((ls) => ls.map((l) => (l.id === locationId ? { ...l, discovered: true } : l)));

    // Save discovered locations using functional update to avoid stale state
    const newDiscovered = [...locations.filter((l) => l.discovered).map((l) => l.id), locationId];
    saveDiscoveredLocations(newDiscovered);
    debouncedSync();
  }, [player, locations, debouncedSync]);

  const claimDaily = useCallback(() => {
    if (!player) return { success: false, message: 'No player' };
    if (!canClaimDaily(player)) return { success: false, message: 'Already claimed today. Come back tomorrow!' };

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const todayKey = getDayKey(today);
    const yesterdayKey = getDayKey(yesterday);
    const lastKey = player.lastDailyAt ? getDayKey(new Date(player.lastDailyAt)) : null;

    const newStreak = lastKey === yesterdayKey ? player.dailyStreak + 1 : 1;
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
      const { data, error: fetchError } = await supabase
        .from('atlas_players')
        .select('*')
        .order('xp', { ascending: false })
        .limit(50);
      if (fetchError) throw fetchError;
      setLeaderboard((data as LeaderboardEntry[]) || []);

      if (player?.id) {
        const rank = ((data as LeaderboardEntry[]) || []).findIndex((e) => e.id === player.id);
        setLeaderboardRank(rank >= 0 ? rank + 1 : null);
      }
    } catch {
      setError('Could not load leaderboard');
    }
  }, [player?.id]);

  const spendCoins = useCallback((amount: number): boolean => {
    if (!player || player.coins < amount) return false;
    setPlayer({ ...player, coins: player.coins - amount });
    return true;
  }, [player]);

  const spendGems = useCallback((amount: number): boolean => {
    if (!player || player.gems < amount) return false;
    setPlayer({ ...player, gems: player.gems - amount });
    return true;
  }, [player]);

  const exchangeGemForCoins = useCallback((): boolean => {
    if (!player || player.gems < 1) return false;
    setPlayer({ ...player, gems: player.gems - 1, coins: player.coins + 50 });
    return true;
  }, [player]);

  const refillEnergyWithGems = useCallback((): boolean => {
    if (!player || player.gems < 5 || player.energy >= player.maxEnergy) return false;
    setPlayer({ ...player, gems: player.gems - 5, energy: player.maxEnergy, lastEnergyAt: Date.now() });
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

  const sellItem = useCallback((itemId: string): { success: boolean; coins: number } => {
    if (!player) return { success: false, coins: 0 };
    const { player: updated, coins } = sellItemLogic(player, itemId);
    if (coins === 0) return { success: false, coins: 0 };
    setPlayer(updated);
    debouncedSync();
    return { success: true, coins };
  }, [player, debouncedSync]);

  const equipTitle = useCallback((title: string) => {
    if (!player || !player.titles.includes(title)) return;
    setPlayer({ ...player, activeTitle: title });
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
        spendGems,
        refillEnergyWithGems,
        exchangeGemForCoins,
        upgradeSkill,
        sellItem,
        equipTitle,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
