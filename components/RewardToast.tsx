import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native';
import { THEME, RARITY_COLORS } from '../lib/constants';
import { Rarity } from '../lib/types';

export function RewardToast({ visible, data, onClose }: { visible: boolean; data: { xp?: number; coins?: number; gems?: number; item?: { name: string; rarity: Rarity; icon: string } | null; message: string } | null; onClose: () => void }) {
  if (!data) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={toastStyles.overlay} onPress={onClose}>
        <View style={toastStyles.card} onStartShouldSetResponder={() => true}>
          <Text style={toastStyles.title}>Rewards Earned</Text>
          <Text style={toastStyles.message}>{data.message}</Text>
          <View style={toastStyles.rewards}>
            {data.xp ? <RewardPill icon="✦" label={`${data.xp} XP`} color={THEME.accent} /> : null}
            {data.coins ? <RewardPill icon="🪙" label={`${data.coins}`} color={THEME.gold} /> : null}
            {data.gems ? <RewardPill icon="💎" label={`${data.gems}`} color={THEME.primary} /> : null}
          </View>
          {data.item ? (
            <View style={[toastStyles.itemBox, { borderColor: RARITY_COLORS[data.item.rarity] }]}>
              <Text style={toastStyles.itemIcon}>{data.item.icon}</Text>
              <View>
                <Text style={[toastStyles.itemName, { color: RARITY_COLORS[data.item.rarity] }]}>{data.item.name}</Text>
                <Text style={toastStyles.itemRarity}>{data.item.rarity.toUpperCase()}</Text>
              </View>
            </View>
          ) : null}
          <TouchableOpacity style={toastStyles.button} onPress={onClose}>
            <Text style={toastStyles.buttonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
}

function RewardPill({ icon, label, color }: { icon: string; label: string; color: string }) {
  return (
    <View style={[toastStyles.pill, { backgroundColor: color + '22', borderColor: color }]}>
      <Text style={toastStyles.pillIcon}>{icon}</Text>
      <Text style={[toastStyles.pillText, { color }]}>{label}</Text>
    </View>
  );
}

const toastStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: THEME.bgElevated,
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.borderActive,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: THEME.success,
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '600',
  },
  rewards: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  pillIcon: { fontSize: 16 },
  pillText: { fontSize: 14, fontWeight: '700' },
  itemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
    backgroundColor: THEME.bgCard,
    marginBottom: 16,
    width: '100%',
  },
  itemIcon: { fontSize: 28 },
  itemName: { fontSize: 15, fontWeight: '700' },
  itemRarity: { fontSize: 11, color: THEME.textMuted, fontWeight: '600', letterSpacing: 1, marginTop: 2 },
  button: {
    backgroundColor: THEME.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
