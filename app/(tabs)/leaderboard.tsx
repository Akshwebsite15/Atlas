import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useGame } from '@/context/GameContext';
import { THEME, AVATARS, FACTIONS } from '@/lib/constants';
import { LeaderboardEntry } from '@/lib/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function LeaderboardScreen() {
  const { player, leaderboard, leaderboardRank, refreshLeaderboard, loading } = useGame();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    refreshLeaderboard();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshLeaderboard();
    setRefreshing(false);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Leaderboard</Text>
        <Text style={styles.headerSub}>Top Atlas Heroes Worldwide</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={THEME.primary} />}
      >
        {/* Your rank card */}
        {player && (
          <View style={styles.yourRankCard}>
            <View style={styles.yourRankLeft}>
              <Text style={styles.yourRankLabel}>Your Rank</Text>
              <Text style={styles.yourRankValue}>
                {leaderboardRank ? `#${leaderboardRank}` : 'Unranked'}
              </Text>
            </View>
            <View style={styles.yourRankRight}>
              <Text style={styles.yourRankName}>{player.name}</Text>
              <Text style={styles.yourRankStats}>Level {player.level} · {player.xp.toLocaleString()} XP</Text>
            </View>
          </View>
        )}

        {/* Leaderboard list */}
        {leaderboard.length === 0 && !refreshing ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🏆</Text>
            <Text style={styles.emptyText}>No entries yet. Be the first!</Text>
          </View>
        ) : (
          leaderboard.map((entry, index) => {
            const isYou = player?.id === entry.id;
            return <LeaderRow key={entry.id} entry={entry} rank={index + 1} isYou={isYou} />;
          })
        )}
      </ScrollView>
    </View>
  );
}

function LeaderRow({ entry, rank, isYou }: { entry: LeaderboardEntry; rank: number; isYou: boolean }) {
  const avatarInfo = AVATARS.find((a) => a.key === entry.avatar);
  const factionInfo = FACTIONS.find((f) => f.key === entry.faction);
  const isTop3 = rank <= 3;
  const rankColor = rank === 1 ? THEME.gold : rank === 2 ? '#c0c0c0' : rank === 3 ? '#cd7f32' : THEME.textMuted;

  return (
    <View style={[styles.row, isYou && styles.rowYou, isTop3 && { borderColor: rankColor + '60' }]}>
      <View style={[styles.rankBadge, isTop3 && { backgroundColor: rankColor + '20' }]}>
        <Text style={[styles.rankText, { color: rankColor }]}>{rank}</Text>
      </View>
      <View style={styles.rowAvatar}>
        <Text style={styles.rowAvatarIcon}>{avatarInfo?.emoji || '🧭'}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowName} numberOfLines={1}>
          {entry.player_name} {isYou && <Text style={styles.youTag}>(You)</Text>}
        </Text>
        <Text style={styles.rowSub}>Lvl {entry.level} · {factionInfo?.label || ''}</Text>
      </View>
      <View style={styles.rowStats}>
        <Text style={styles.rowXp}>{entry.xp.toLocaleString()}</Text>
        <Text style={styles.rowXpLabel}>XP</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: THEME.bg },
  header: { paddingHorizontal: 20, paddingVertical: 12 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: THEME.text },
  headerSub: { fontSize: 14, color: THEME.textDim, marginTop: 2 },
  scroll: { flex: 1 },
  yourRankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.primary + '15',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: THEME.primary,
  },
  yourRankLeft: {},
  yourRankLabel: { fontSize: 12, color: THEME.textMuted, fontWeight: '600' },
  yourRankValue: { fontSize: 24, fontWeight: '800', color: THEME.primary, marginTop: 2 },
  yourRankRight: { alignItems: 'flex-end' },
  yourRankName: { fontSize: 16, fontWeight: '700', color: THEME.text },
  yourRankStats: { fontSize: 12, color: THEME.textDim, marginTop: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: THEME.bgElevated,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 20,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  rowYou: { borderColor: THEME.primary, backgroundColor: THEME.primary + '10' },
  rankBadge: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: THEME.bgCard,
    alignItems: 'center', justifyContent: 'center',
  },
  rankText: { fontSize: 16, fontWeight: '800' },
  rowAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: THEME.bgCard,
    alignItems: 'center', justifyContent: 'center',
  },
  rowAvatarIcon: { fontSize: 20 },
  rowName: { fontSize: 15, fontWeight: '700', color: THEME.text },
  youTag: { fontSize: 12, color: THEME.primary, fontWeight: '600' },
  rowSub: { fontSize: 11, color: THEME.textMuted, marginTop: 2 },
  rowStats: { alignItems: 'flex-end' },
  rowXp: { fontSize: 16, fontWeight: '800', color: THEME.accent },
  rowXpLabel: { fontSize: 10, color: THEME.textMuted, fontWeight: '600' },
  emptyCard: { backgroundColor: THEME.bgCard, borderRadius: 16, padding: 40, marginHorizontal: 20, alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 14, color: THEME.textDim, textAlign: 'center' },
});
