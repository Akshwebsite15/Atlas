import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList } from 'react-native';
import { useGame } from '@/context/GameContext';
import { THEME, RARITY_COLORS, AVATARS, FACTIONS } from '@/lib/constants';
import { Rarity } from '@/lib/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CharacterScreen() {
  const { player, upgradeSkill } = useGame();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'skills' | 'inventory' | 'titles'>('skills');

  if (!player) return null;

  const avatarInfo = AVATARS.find((a) => a.key === player.avatar);
  const factionInfo = FACTIONS.find((f) => f.key === player.faction);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Hero</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero profile */}
        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            <View style={[styles.profileAvatar, { borderColor: factionInfo?.color }]}>
              <Text style={styles.profileAvatarIcon}>{avatarInfo?.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.profileName}>{player.name}</Text>
              <Text style={styles.profileTitle}>{player.activeTitle}</Text>
              <Text style={styles.profileClass}>{avatarInfo?.label} · {factionInfo?.label}</Text>
            </View>
            <View style={styles.levelCircle}>
              <Text style={styles.levelNum}>{player.level}</Text>
              <Text style={styles.levelLabel}>LVL</Text>
            </View>
          </View>
          <View style={styles.xpBar}>
            <View style={[styles.xpFill, { width: `${Math.min(100, (player.xp / player.xpToNext) * 100)}%` }]} />
            <Text style={styles.xpText}>{player.xp} / {player.xpToNext} XP</Text>
          </View>
        </View>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <StatCard icon="✦" label="Quests Done" value={player.questsCompleted} color={THEME.accent} />
          <StatCard icon="🗺️" label="Discoveries" value={player.discoveries} color={THEME.success} />
          <StatCard icon="🪙" label="Coins" value={player.coins} color={THEME.gold} />
          <StatCard icon="💎" label="Gems" value={player.gems} color={THEME.primary} />
        </View>

        {/* Tab switcher */}
        <View style={styles.tabBar}>
          <TabBtn label="Skills" active={tab === 'skills'} onPress={() => setTab('skills')} />
          <TabBtn label="Inventory" active={tab === 'inventory'} onPress={() => setTab('inventory')} />
          <TabBtn label="Titles" active={tab === 'titles'} onPress={() => setTab('titles')} />
        </View>

        {/* Skills */}
        {tab === 'skills' && (
          <View style={styles.contentArea}>
            {player.skills.map((skill) => {
              const cost = skill.level * 50;
              const maxed = skill.level >= skill.maxLevel;
              return (
                <View key={skill.id} style={styles.skillCard}>
                  <View style={styles.skillInfo}>
                    <Text style={styles.skillName}>{skill.name}</Text>
                    <Text style={styles.skillLevel}>Level {skill.level} / {skill.maxLevel}</Text>
                    <View style={styles.skillBar}>
                      {Array.from({ length: skill.maxLevel }).map((_, i) => (
                        <View key={i} style={[styles.skillDot, i < skill.level && { backgroundColor: THEME.primary }]} />
                      ))}
                    </View>
                  </View>
                  <TouchableOpacity
                    style={[styles.skillBtn, (maxed || player.coins < cost) && styles.skillBtnDisabled]}
                    disabled={maxed || player.coins < cost}
                    onPress={() => upgradeSkill(skill.id)}
                  >
                    <Text style={styles.skillBtnText}>
                      {maxed ? 'MAX' : `${cost} 🪙`}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {/* Inventory */}
        {tab === 'inventory' && (
          <View style={styles.contentArea}>
            {player.inventory.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyIcon}>📦</Text>
                <Text style={styles.emptyText}>No items yet. Complete quests to earn rewards!</Text>
              </View>
            ) : (
              <FlatList
                data={player.inventory}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                numColumns={2}
                columnWrapperStyle={{ gap: 12 }}
                contentContainerStyle={{ gap: 12 }}
                renderItem={({ item }) => (
                  <View style={[styles.invCard, { borderColor: RARITY_COLORS[item.rarity] }]}>
                    <Text style={styles.invIcon}>{item.icon}</Text>
                    <Text style={styles.invName} numberOfLines={1}>{item.name}</Text>
                    <Text style={[styles.invRarity, { color: RARITY_COLORS[item.rarity] }]}>{item.rarity.toUpperCase()}</Text>
                    <View style={styles.invCount}>
                      <Text style={styles.invCountText}>x{item.count}</Text>
                    </View>
                  </View>
                )}
              />
            )}
          </View>
        )}

        {/* Titles */}
        {tab === 'titles' && (
          <View style={styles.contentArea}>
            {player.titles.map((title) => (
              <View key={title} style={[styles.titleCard, player.activeTitle === title && styles.titleActive]}>
                <Text style={[styles.titleName, player.activeTitle === title && styles.titleNameActive]}>{title}</Text>
                {player.activeTitle === title && <Text style={styles.titleBadge}>EQUIPPED</Text>}
              </View>
            ))}
            <Text style={styles.titleHint}>Unlock new titles by leveling up and completing milestones.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: any; color: string }) {
  return (
    <View style={[styles.statCard, { borderColor: color + '30' }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{typeof value === 'number' ? value.toLocaleString() : value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function TabBtn({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[styles.tabBtn, active && styles.tabBtnActive]}
      onPress={onPress}
    >
      <Text style={[styles.tabBtnText, active && styles.tabBtnTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: THEME.bg },
  header: { paddingHorizontal: 20, paddingVertical: 12 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: THEME.text },
  scroll: { flex: 1 },
  profileCard: {
    backgroundColor: THEME.bgElevated,
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  profileTop: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  profileAvatar: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: THEME.primary + '20',
    borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  profileAvatarIcon: { fontSize: 32 },
  profileName: { fontSize: 20, fontWeight: '700', color: THEME.text },
  profileTitle: { fontSize: 13, color: THEME.accent, fontWeight: '600', marginTop: 2 },
  profileClass: { fontSize: 12, color: THEME.textDim, marginTop: 4 },
  levelCircle: {
    width: 52, height: 52, borderRadius: 14,
    backgroundColor: THEME.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  levelNum: { fontSize: 22, fontWeight: '800', color: '#fff' },
  levelLabel: { fontSize: 9, color: 'rgba(255,255,255,0.7)', fontWeight: '700', letterSpacing: 1 },
  xpBar: { height: 22, backgroundColor: THEME.bg, borderRadius: 11, overflow: 'hidden', justifyContent: 'center', position: 'relative' },
  xpFill: { position: 'absolute', top: 0, left: 0, bottom: 0, backgroundColor: THEME.accent, borderRadius: 11 },
  xpText: { textAlign: 'center', fontSize: 11, fontWeight: '700', color: '#fff', zIndex: 1 },
  statsGrid: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 20, flexWrap: 'wrap' },
  statCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: THEME.bgCard,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  statIcon: { fontSize: 20, marginBottom: 6 },
  statValue: { fontSize: 20, fontWeight: '800', color: THEME.text },
  statLabel: { fontSize: 11, color: THEME.textMuted, fontWeight: '600', marginTop: 4 },
  tabBar: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 16, backgroundColor: THEME.bgCard, borderRadius: 12, padding: 4 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  tabBtnActive: { backgroundColor: THEME.primary },
  tabBtnText: { fontSize: 13, fontWeight: '700', color: THEME.textDim },
  tabBtnTextActive: { color: '#fff' },
  contentArea: { paddingHorizontal: 20 },
  skillCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.bgElevated,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  skillInfo: { flex: 1 },
  skillName: { fontSize: 15, fontWeight: '700', color: THEME.text },
  skillLevel: { fontSize: 12, color: THEME.textDim, marginTop: 2, marginBottom: 8 },
  skillBar: { flexDirection: 'row', gap: 4 },
  skillDot: { width: 16, height: 6, borderRadius: 3, backgroundColor: THEME.border },
  skillBtn: {
    backgroundColor: THEME.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  skillBtnDisabled: { backgroundColor: THEME.border },
  skillBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  invCard: {
    flex: 1,
    backgroundColor: THEME.bgElevated,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    minHeight: 110,
    justifyContent: 'center',
  },
  invIcon: { fontSize: 32, marginBottom: 6 },
  invName: { fontSize: 13, fontWeight: '700', color: THEME.text, textAlign: 'center' },
  invRarity: { fontSize: 9, fontWeight: '800', letterSpacing: 1, marginTop: 4 },
  invCount: {
    position: 'absolute',
    top: 8, right: 8,
    backgroundColor: THEME.bg,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  invCountText: { fontSize: 11, fontWeight: '700', color: THEME.textDim },
  titleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.bgElevated,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  titleActive: { borderColor: THEME.gold, backgroundColor: THEME.gold + '10' },
  titleName: { fontSize: 15, fontWeight: '700', color: THEME.textDim },
  titleNameActive: { color: THEME.gold },
  titleBadge: { fontSize: 10, fontWeight: '800', color: THEME.gold, letterSpacing: 1 },
  titleHint: { fontSize: 12, color: THEME.textMuted, textAlign: 'center', marginTop: 16 },
  emptyCard: { backgroundColor: THEME.bgCard, borderRadius: 16, padding: 32, alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 14, color: THEME.textDim, textAlign: 'center', lineHeight: 20 },
});
