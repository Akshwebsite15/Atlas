import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, Modal, Pressable } from 'react-native';
import { useGame } from '@/context/GameContext';
import { THEME, RARITY_COLORS, AVATARS } from '@/lib/constants';
import { Quest, Puzzle } from '@/lib/types';
import { RewardToast } from '@/components/RewardToast';
import { CombatModal } from '@/components/CombatModal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const QUEST_TYPE_ICONS: Record<string, string> = {
  combat: '⚔️',
  puzzle: '🧩',
  discovery: '🔍',
  rescue: '💎',
  collection: '📦',
};

export default function QuestsScreen() {
  const { player, quests, completeQuest } = useGame();
  const insets = useSafeAreaInsets();
  const [rewardData, setRewardData] = useState<any>(null);
  const [rewardVisible, setRewardVisible] = useState(false);
  const [combatVisible, setCombatVisible] = useState(false);
  const [activeEnemy, setActiveEnemy] = useState<any>(null);
  const [activeQuestId, setActiveQuestId] = useState<string | null>(null);
  const [puzzleModal, setPuzzleModal] = useState<Quest | null>(null);
  const [puzzleResult, setPuzzleResult] = useState<'correct' | 'wrong' | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const avatarInfo = AVATARS.find((a) => a.key === player?.avatar);
  const activeQuests = useMemo(() => quests.filter((q) => !q.completed), [quests]);
  const completedQuests = useMemo(() => quests.filter((q) => q.completed), [quests]);

  const handleStartQuest = (quest: Quest) => {
    if (quest.completed) return;
    if (quest.enemy) {
      setActiveEnemy(quest.enemy);
      setActiveQuestId(quest.id);
      setCombatVisible(true);
    } else if (quest.puzzle) {
      setPuzzleModal(quest);
      setPuzzleResult(null);
      setSelectedOption(null);
    } else {
      // Direct completion for discovery/rescue/collection without enemy
      doCompleteQuest(quest.id);
    }
  };

  const doCompleteQuest = (questId: string) => {
    const result = completeQuest(questId);
    if (result.success) {
      setRewardData({
        message: result.message,
        xp: result.rewards?.xp,
        coins: result.rewards?.coins,
        gems: result.rewards?.gems,
        item: result.rewards?.item,
      });
      setRewardVisible(true);
    } else {
      setRewardData({ message: result.message });
      setRewardVisible(true);
    }
  };

  const handleCombatWin = () => {
    setCombatVisible(false);
    if (activeQuestId) doCompleteQuest(activeQuestId);
    setActiveEnemy(null);
    setActiveQuestId(null);
  };

  const handleCombatLose = () => {
    setCombatVisible(false);
    setRewardData({ message: 'You were defeated! The quest remains incomplete. Try again with more energy.' });
    setRewardVisible(true);
    setActiveEnemy(null);
    setActiveQuestId(null);
  };

  const handlePuzzleAnswer = (index: number) => {
    if (!puzzleModal || !puzzleModal.puzzle || puzzleResult) return;
    setSelectedOption(index);
    const correct = index === puzzleModal.puzzle.answerIndex;
    setPuzzleResult(correct ? 'correct' : 'wrong');
    setTimeout(() => {
      setPuzzleModal(null);
      setPuzzleResult(null);
      setSelectedOption(null);
      if (correct) {
        doCompleteQuest(puzzleModal.id);
      } else {
        setRewardData({ message: 'Incorrect! The cipher remains unsolved. Try again later.' });
        setRewardVisible(true);
      }
    }, 1500);
  };

  if (!player) return null;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Quests</Text>
        <Text style={styles.headerSub}>AI-Generated Daily Missions</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Energy indicator */}
        <View style={styles.energyBar}>
          <View style={styles.energyRow}>
            <Text style={styles.energyIcon}>⚡</Text>
            <Text style={styles.energyText}>{player.energy} / {player.maxEnergy} Energy</Text>
          </View>
          <View style={styles.energyTrack}>
            <View style={[styles.energyFill, { width: `${(player.energy / player.maxEnergy) * 100}%` }]} />
          </View>
          <Text style={styles.energyHint}>Each quest costs 10 energy. Regenerates over time.</Text>
        </View>

        {/* Active quests */}
        <Text style={styles.sectionTitle}>Active Quests ({activeQuests.length})</Text>
        {activeQuests.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🌙</Text>
            <Text style={styles.emptyText}>All quests complete! Check back tomorrow for new adventures.</Text>
          </View>
        ) : (
          activeQuests.map((quest) => (
            <View key={quest.id} style={styles.questCard}>
              <View style={styles.questTop}>
                <View style={[styles.questTypeIcon, { backgroundColor: getQuestColor(quest.type) }]}>
                  <Text style={styles.questTypeEmoji}>{QUEST_TYPE_ICONS[quest.type]}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.questTitle}>{quest.title}</Text>
                  <Text style={styles.questDesc}>{quest.description}</Text>
                </View>
                <DifficultyBadge difficulty={quest.difficulty} />
              </View>
              <Text style={styles.questFlavor}>"{quest.flavor}"</Text>
              <View style={styles.questRewards}>
                <RewardTag icon="✦" label={`${quest.xpReward} XP`} color={THEME.accent} />
                <RewardTag icon="🪙" label={`${quest.coinReward}`} color={THEME.gold} />
                {quest.gemReward > 0 && <RewardTag icon="💎" label={`${quest.gemReward}`} color={THEME.primary} />}
              </View>
              <TouchableOpacity
                style={[styles.questBtn, player.energy < 10 && styles.questBtnDisabled]}
                disabled={player.energy < 10}
                onPress={() => handleStartQuest(quest)}
              >
                <Text style={styles.questBtnText}>
                  {player.energy < 10 ? 'Not Enough Energy' : quest.enemy ? '⚔️ Fight' : quest.puzzle ? '🧩 Solve' : '▶️ Start'}
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        {/* Completed */}
        {completedQuests.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Completed ({completedQuests.length})</Text>
            {completedQuests.map((quest) => (
              <View key={quest.id} style={[styles.questCard, styles.questCardDone]}>
                <View style={styles.questTop}>
                  <View style={[styles.questTypeIcon, { backgroundColor: THEME.success + '30' }]}>
                    <Text style={styles.questTypeEmoji}>{QUEST_TYPE_ICONS[quest.type]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.questTitle, { color: THEME.textDim }]}>{quest.title}</Text>
                    <Text style={styles.questDoneText}>Completed ✓</Text>
                  </View>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      {/* Combat */}
      <CombatModal
        visible={combatVisible}
        enemy={activeEnemy}
        avatar={player.avatar}
        skills={player.skills}
        onWin={handleCombatWin}
        onLose={handleCombatLose}
        onClose={() => setCombatVisible(false)}
      />

      {/* Puzzle */}
      <Modal visible={!!puzzleModal} transparent animationType="slide" onRequestClose={() => setPuzzleModal(null)}>
        <Pressable style={styles.modalOverlay} onPress={() => !puzzleResult && setPuzzleModal(null)}>
          <View style={styles.puzzleCard} onStartShouldSetResponder={() => true}>
            <Text style={styles.puzzleHeader}>🧩 CIPHER</Text>
            <Text style={styles.puzzleQuestion}>{puzzleModal?.puzzle?.question}</Text>
            {puzzleModal?.puzzle?.options.map((opt, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.puzzleOption,
                  selectedOption === i && puzzleResult === 'correct' && { backgroundColor: THEME.success + '30', borderColor: THEME.success },
                  selectedOption === i && puzzleResult === 'wrong' && { backgroundColor: THEME.error + '30', borderColor: THEME.error },
                ]}
                disabled={!!puzzleResult}
                onPress={() => handlePuzzleAnswer(i)}
              >
                <Text style={styles.puzzleOptionText}>{opt}</Text>
              </TouchableOpacity>
            ))}
            {puzzleResult === 'correct' && <Text style={styles.puzzleResultCorrect}>Correct!</Text>}
            {puzzleResult === 'wrong' && <Text style={styles.puzzleResultWrong}>Incorrect!</Text>}
          </View>
        </Pressable>
      </Modal>

      <RewardToast visible={rewardVisible} data={rewardData} onClose={() => setRewardVisible(false)} />
    </View>
  );
}

function getQuestColor(type: string): string {
  const map: Record<string, string> = {
    combat: THEME.error + '30',
    puzzle: THEME.accent + '30',
    discovery: THEME.success + '30',
    rescue: THEME.gold + '30',
    collection: THEME.primary + '30',
  };
  return map[type] || THEME.border;
}

function DifficultyBadge({ difficulty }: { difficulty: number }) {
  const color = difficulty <= 3 ? THEME.success : difficulty <= 6 ? THEME.warning : THEME.error;
  return (
    <View style={[styles.diffBadge, { borderColor: color }]}>
      <Text style={[styles.diffText, { color }]}>D{difficulty}</Text>
    </View>
  );
}

function RewardTag({ icon, label, color }: { icon: string; label: string; color: string }) {
  return (
    <View style={[styles.rewardTag, { backgroundColor: color + '15' }]}>
      <Text style={styles.rewardTagIcon}>{icon}</Text>
      <Text style={[styles.rewardTagText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: THEME.bg },
  header: { paddingHorizontal: 20, paddingVertical: 12 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: THEME.text },
  headerSub: { fontSize: 14, color: THEME.textDim, marginTop: 2 },
  scroll: { flex: 1 },
  energyBar: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: THEME.bgCard,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  energyRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  energyIcon: { fontSize: 18 },
  energyText: { fontSize: 14, fontWeight: '700', color: THEME.text },
  energyTrack: { height: 8, backgroundColor: THEME.bg, borderRadius: 4, overflow: 'hidden' },
  energyFill: { height: '100%', backgroundColor: THEME.warning, borderRadius: 4 },
  energyHint: { fontSize: 11, color: THEME.textMuted, marginTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: THEME.text, paddingHorizontal: 20, marginBottom: 12 },
  questCard: {
    backgroundColor: THEME.bgElevated,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  questCardDone: { opacity: 0.5 },
  questTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 8 },
  questTypeIcon: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  questTypeEmoji: { fontSize: 20 },
  questTitle: { fontSize: 15, fontWeight: '700', color: THEME.text, marginBottom: 4 },
  questDesc: { fontSize: 13, color: THEME.textDim, lineHeight: 18 },
  questFlavor: { fontSize: 12, color: THEME.textMuted, fontStyle: 'italic', marginBottom: 10, marginTop: 2 },
  questRewards: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  rewardTag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  rewardTagIcon: { fontSize: 12 },
  rewardTagText: { fontSize: 12, fontWeight: '700' },
  questBtn: {
    backgroundColor: THEME.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  questBtnDisabled: { backgroundColor: THEME.border },
  questBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  diffBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1.5,
  },
  diffText: { fontSize: 12, fontWeight: '800' },
  questDoneText: { fontSize: 12, color: THEME.success, fontWeight: '600', marginTop: 2 },
  emptyCard: {
    backgroundColor: THEME.bgCard,
    borderRadius: 16,
    padding: 32,
    marginHorizontal: 20,
    alignItems: 'center',
  },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 14, color: THEME.textDim, textAlign: 'center', lineHeight: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  puzzleCard: {
    backgroundColor: THEME.bgElevated,
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: THEME.accent,
  },
  puzzleHeader: { fontSize: 13, fontWeight: '800', color: THEME.accent, letterSpacing: 3, textAlign: 'center', marginBottom: 20 },
  puzzleQuestion: { fontSize: 16, color: THEME.text, fontWeight: '600', textAlign: 'center', marginBottom: 20, lineHeight: 22 },
  puzzleOption: {
    backgroundColor: THEME.bgCard,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: THEME.border,
  },
  puzzleOptionText: { fontSize: 15, color: THEME.text, fontWeight: '600', textAlign: 'center' },
  puzzleResultCorrect: { fontSize: 18, fontWeight: '700', color: THEME.success, textAlign: 'center', marginTop: 12 },
  puzzleResultWrong: { fontSize: 18, fontWeight: '700', color: THEME.error, textAlign: 'center', marginTop: 12 },
});
