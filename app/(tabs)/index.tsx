import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, Pressable, Modal } from 'react-native';
import { useGame } from '@/context/GameContext';
import { THEME, RARITY_COLORS, RARITY_GLOW, AVATARS, FACTIONS } from '@/lib/constants';
import { WorldLocation } from '@/lib/types';
import { RewardToast } from '@/components/RewardToast';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const { player, locations, discoverLocation, claimDaily, quests } = useGame();
  const insets = useSafeAreaInsets();
  const [rewardData, setRewardData] = useState<any>(null);
  const [rewardVisible, setRewardVisible] = useState(false);
  const [selectedLoc, setSelectedLoc] = useState<WorldLocation | null>(null);

  const avatarInfo = AVATARS.find((a) => a.key === player?.avatar);
  const factionInfo = FACTIONS.find((f) => f.key === player?.faction);

  const undiscoveredCount = locations.filter((l) => !l.discovered).length;
  const discoveredCount = locations.filter((l) => l.discovered).length;
  const activeQuests = quests.filter((q) => !q.completed).length;

  const handleDiscover = (loc: WorldLocation) => {
    if (loc.discovered) return;
    discoverLocation(loc.id);
    setRewardData({
      message: `Discovered ${loc.name}!`,
      xp: 30,
      coins: 15,
    });
    setRewardVisible(true);
    setSelectedLoc(null);
  };

  const handleDaily = () => {
    const result = claimDaily();
    if (result.success) {
      setRewardData({
        message: result.message,
        coins: result.rewards?.coins,
        gems: result.rewards?.gems,
      });
      setRewardVisible(true);
    }
  };

  if (!player) return null;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back</Text>
          <Text style={styles.playerName}>{player.name}</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.currencyPill}>
            <Text style={styles.currencyIcon}>🪙</Text>
            <Text style={styles.currencyText}>{player.coins.toLocaleString()}</Text>
          </View>
          <View style={[styles.currencyPill, { borderColor: THEME.primary }]}>
            <Text style={styles.currencyIcon}>💎</Text>
            <Text style={styles.currencyText}>{player.gems}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroAvatar}>
              <Text style={styles.heroAvatarIcon}>{avatarInfo?.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroName}>{player.name}</Text>
              <Text style={styles.heroTitle}>{player.activeTitle}</Text>
              <View style={styles.heroMeta}>
                <View style={[styles.factionTag, { borderColor: factionInfo?.color }]}>
                  <Text style={[styles.factionText, { color: factionInfo?.color }]}>{factionInfo?.emoji} {factionInfo?.label}</Text>
                </View>
              </View>
            </View>
            <View style={styles.levelBadge}>
              <Text style={styles.levelNum}>{player.level}</Text>
              <Text style={styles.levelLabel}>LVL</Text>
            </View>
          </View>
          {/* XP bar */}
          <View style={styles.xpBar}>
            <View style={[styles.xpFill, { width: `${Math.min(100, (player.xp / player.xpToNext) * 100)}%` }]} />
            <Text style={styles.xpText}>{player.xp} / {player.xpToNext} XP</Text>
          </View>
          {/* Stats row */}
          <View style={styles.statsRow}>
            <StatBox icon="✦" label="Quests" value={player.questsCompleted} />
            <StatBox icon="🗺️" label="Found" value={player.discoveries} />
            <StatBox icon="⚡" label="Energy" value={`${player.energy}/${player.maxEnergy}`} />
          </View>
        </View>

        {/* Daily reward */}
        <TouchableOpacity style={styles.dailyCard} onPress={handleDaily} activeOpacity={0.8}>
          <View style={styles.dailyLeft}>
            <Text style={styles.dailyIcon}>🎁</Text>
            <View>
              <Text style={styles.dailyTitle}>Daily Reward</Text>
              <Text style={styles.dailySub}>{player.dailyStreak > 0 ? `${player.dailyStreak} day streak!` : 'Claim your first reward'}</Text>
            </View>
          </View>
          <Text style={styles.dailyBtn}>CLAIM</Text>
        </TouchableOpacity>

        {/* Quick stats */}
        <View style={styles.quickRow}>
          <QuickStat label="Active Quests" value={activeQuests} color={THEME.accent} />
          <QuickStat label="Discovered" value={discoveredCount} color={THEME.success} />
          <QuickStat label="Hidden" value={undiscoveredCount} color={THEME.warning} />
        </View>

        {/* World Map */}
        <Text style={styles.sectionTitle}>World Map</Text>
        <Text style={styles.sectionSub}>Tap a location to explore and discover</Text>
        <FlatList
          data={locations}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={{ gap: 12 }}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.locCard,
                item.discovered && styles.locCardDiscovered,
                !item.discovered && { borderColor: RARITY_COLORS[item.rarity], shadowColor: RARITY_GLOW[item.rarity] },
              ]}
              onPress={() => setSelectedLoc(item)}
            >
              <Text style={styles.locIcon}>{item.discovered ? item.icon : '❓'}</Text>
              <Text style={styles.locName} numberOfLines={1}>{item.discovered ? item.name : '???'}</Text>
              <View style={[styles.locRarity, { backgroundColor: RARITY_COLORS[item.rarity] + '30' }]}>
                <Text style={[styles.locRarityText, { color: RARITY_COLORS[item.rarity] }]}>{item.rarity.toUpperCase()}</Text>
              </View>
            </Pressable>
          )}
        />
      </ScrollView>

      {/* Location detail modal */}
      <Modal visible={!!selectedLoc} transparent animationType="slide" onRequestClose={() => setSelectedLoc(null)}>
        <Pressable style={styles.modalOverlay} onPress={() => setSelectedLoc(null)}>
          <View style={styles.modalCard} onStartShouldSetResponder={() => true}>
            {selectedLoc && (
              <>
                <Text style={styles.modalIcon}>{selectedLoc.discovered ? selectedLoc.icon : '❓'}</Text>
                <Text style={styles.modalTitle}>{selectedLoc.discovered ? selectedLoc.name : 'Unknown Location'}</Text>
                <Text style={styles.modalType}>{selectedLoc.type}</Text>
                <Text style={styles.modalDesc}>{selectedLoc.discovered ? selectedLoc.description : 'This location has not been discovered yet. Explore to reveal its secrets.'}</Text>
                <View style={[styles.locRarity, { backgroundColor: RARITY_COLORS[selectedLoc.rarity] + '30', alignSelf: 'center', marginTop: 12 }]}>
                  <Text style={[styles.locRarityText, { color: RARITY_COLORS[selectedLoc.rarity] }]}>{selectedLoc.rarity.toUpperCase()}</Text>
                </View>
                {!selectedLoc.discovered && (
                  <TouchableOpacity style={styles.modalBtn} onPress={() => handleDiscover(selectedLoc)}>
                    <Text style={styles.modalBtnText}>⚡ Explore (10 Energy)</Text>
                  </TouchableOpacity>
                )}
                {selectedLoc.discovered && (
                  <TouchableOpacity style={[styles.modalBtn, { backgroundColor: THEME.bgCard }]} onPress={() => setSelectedLoc(null)}>
                    <Text style={[styles.modalBtnText, { color: THEME.textDim }]}>Close</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </Pressable>
      </Modal>

      <RewardToast visible={rewardVisible} data={rewardData} onClose={() => setRewardVisible(false)} />
    </View>
  );
}

function StatBox({ icon, label, value }: { icon: string; label: string; value: any }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function QuickStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={[styles.quickCard, { borderColor: color + '40' }]}>
      <Text style={[styles.quickValue, { color }]}>{value}</Text>
      <Text style={styles.quickLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: THEME.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  greeting: { fontSize: 12, color: THEME.textMuted, fontWeight: '600' },
  playerName: { fontSize: 18, fontWeight: '700', color: THEME.text },
  headerRight: { flexDirection: 'row', gap: 8 },
  currencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.bgCard,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  currencyIcon: { fontSize: 14 },
  currencyText: { fontSize: 13, fontWeight: '700', color: THEME.text },
  scroll: { flex: 1 },
  heroCard: {
    backgroundColor: THEME.bgElevated,
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  heroAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: THEME.primary + '20',
    borderWidth: 2,
    borderColor: THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroAvatarIcon: { fontSize: 28 },
  heroName: { fontSize: 18, fontWeight: '700', color: THEME.text },
  heroTitle: { fontSize: 12, color: THEME.accent, fontWeight: '600', marginTop: 2 },
  heroMeta: { flexDirection: 'row', marginTop: 6 },
  factionTag: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
  },
  factionText: { fontSize: 11, fontWeight: '700' },
  levelBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelNum: { fontSize: 20, fontWeight: '800', color: '#fff' },
  levelLabel: { fontSize: 9, color: 'rgba(255,255,255,0.7)', fontWeight: '700', letterSpacing: 1 },
  xpBar: {
    height: 22,
    backgroundColor: THEME.bg,
    borderRadius: 11,
    overflow: 'hidden',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 14,
  },
  xpFill: {
    position: 'absolute',
    top: 0, left: 0, bottom: 0,
    backgroundColor: THEME.accent,
    borderRadius: 11,
  },
  xpText: { textAlign: 'center', fontSize: 11, fontWeight: '700', color: '#fff', zIndex: 1 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statBox: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: THEME.bgCard,
    borderRadius: 12,
    paddingVertical: 10,
  },
  statIcon: { fontSize: 16, marginBottom: 4 },
  statValue: { fontSize: 16, fontWeight: '700', color: THEME.text },
  statLabel: { fontSize: 10, color: THEME.textMuted, fontWeight: '600', marginTop: 2 },
  dailyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.bgElevated,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: THEME.warning + '50',
  },
  dailyLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dailyIcon: { fontSize: 32 },
  dailyTitle: { fontSize: 16, fontWeight: '700', color: THEME.text },
  dailySub: { fontSize: 12, color: THEME.textDim, marginTop: 2 },
  dailyBtn: {
    backgroundColor: THEME.warning,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: '#000',
    fontWeight: '800',
    fontSize: 13,
    overflow: 'hidden',
  },
  quickRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 20 },
  quickCard: {
    flex: 1,
    backgroundColor: THEME.bgCard,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  quickValue: { fontSize: 22, fontWeight: '800' },
  quickLabel: { fontSize: 11, color: THEME.textMuted, fontWeight: '600', marginTop: 4 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: THEME.text, paddingHorizontal: 20, marginBottom: 4 },
  sectionSub: { fontSize: 13, color: THEME.textDim, paddingHorizontal: 20, marginBottom: 16 },
  locCard: {
    flex: 1,
    backgroundColor: THEME.bgCard,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: THEME.border,
    minHeight: 120,
    justifyContent: 'center',
  },
  locCardDiscovered: {
    borderColor: THEME.border,
    opacity: 0.85,
  },
  locIcon: { fontSize: 36, marginBottom: 8 },
  locName: { fontSize: 13, fontWeight: '700', color: THEME.text, textAlign: 'center', marginBottom: 6 },
  locRarity: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  locRarityText: { fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: THEME.bgElevated,
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  modalIcon: { fontSize: 56, marginBottom: 12 },
  modalTitle: { fontSize: 22, fontWeight: '700', color: THEME.text, textAlign: 'center' },
  modalType: { fontSize: 12, color: THEME.accent, fontWeight: '600', marginTop: 4 },
  modalDesc: { fontSize: 14, color: THEME.textDim, textAlign: 'center', lineHeight: 20, marginTop: 16 },
  modalBtn: {
    backgroundColor: THEME.primary,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
    marginTop: 24,
  },
  modalBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
