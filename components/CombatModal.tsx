import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native';
import { THEME } from '../lib/constants';
import { Enemy, AvatarKey, SkillState } from '../lib/types';
import { getAvatarBonus } from '../lib/gameLogic';

interface CombatModalProps {
  visible: boolean;
  enemy: Enemy | null;
  avatar: AvatarKey;
  skills: SkillState[];
  onWin: () => void;
  onLose: () => void;
  onClose: () => void;
}

export function CombatModal({ visible, enemy, avatar, skills, onWin, onLose, onClose }: CombatModalProps) {
  const [enemyHp, setEnemyHp] = useState(0);
  const [playerHp, setPlayerHp] = useState(100);
  const [maxPlayerHp, setMaxPlayerHp] = useState(100);
  const [log, setLog] = useState<string[]>([]);
  const [turn, setTurn] = useState<'player' | 'enemy' | 'done'>('player');
  const [busy, setBusy] = useState(false);

  const strikeLevel = skills.find((s) => s.id === 'strike')?.level ?? 1;
  const shieldLevel = skills.find((s) => s.id === 'shield')?.level ?? 1;

  const bonus = getAvatarBonus(avatar);
  const strikeBonus = 1 + (strikeLevel - 1) * 0.15;
  const shieldBonus = 1 - (shieldLevel - 1) * 0.08;
  const maxHp = 100 + (shieldLevel - 1) * 10;

  useEffect(() => {
    if (enemy && visible) {
      setEnemyHp(enemy.hp);
      setPlayerHp(maxHp);
      setMaxPlayerHp(maxHp);
      setLog([`A ${enemy.name} appears!`]);
      setTurn('player');
      setBusy(false);
    }
  }, [enemy, visible]);

  const playerAttack = useCallback(() => {
    if (!enemy || busy || turn !== 'player') return;
    setBusy(true);
    const baseDmg = Math.round((15 + Math.random() * 10) * bonus.combatMult * strikeBonus);
    const dmg = Math.max(1, baseDmg - Math.round(enemy.defense * 0.3));
    const newHp = Math.max(0, enemyHp - dmg);
    setEnemyHp(newHp);
    setLog((l) => [`You strike for ${dmg} damage!`, ...l].slice(0, 5));

    if (newHp <= 0) {
      setTurn('done');
      setBusy(false);
      setTimeout(() => onWin(), 800);
      return;
    }

    setTurn('enemy');
    setTimeout(() => {
      const eDmg = Math.max(1, Math.round(enemy.attack * (0.8 + Math.random() * 0.4) * bonus.defenseMult * shieldBonus));
      const pNewHp = Math.max(0, playerHp - eDmg);
      setPlayerHp(pNewHp);
      setLog((l) => [`${enemy.name} hits you for ${eDmg}!`, ...l].slice(0, 5));
      if (pNewHp <= 0) {
        setTurn('done');
        setBusy(false);
        setTimeout(() => onLose(), 800);
        return;
      }
      setTurn('player');
      setBusy(false);
    }, 700);
  }, [enemy, enemyHp, playerHp, turn, busy, bonus, strikeBonus, shieldBonus, onWin, onLose]);

  const playerDefend = useCallback(() => {
    if (!enemy || busy || turn !== 'player') return;
    setBusy(true);
    setLog((l) => ['You brace and counter!', ...l].slice(0, 5));
    setTurn('enemy');
    setTimeout(() => {
      // Reduced damage + counter-attack
      const eDmg = Math.max(1, Math.round(enemy.attack * 0.3 * bonus.defenseMult * shieldBonus));
      const pNewHp = Math.max(0, playerHp - eDmg);
      setPlayerHp(pNewHp);
      // Counter: 60% of a normal hit
      const counterDmg = Math.max(1, Math.round((12 + Math.random() * 6) * bonus.combatMult * strikeBonus * 0.6) - Math.round(enemy.defense * 0.2));
      const eNewHp = Math.max(0, enemyHp - counterDmg);
      setEnemyHp(eNewHp);
      setLog((l) => [`${enemy.name} hits you for ${eDmg} (blocked)! You counter for ${counterDmg}!`, ...l].slice(0, 5));

      if (eNewHp <= 0) {
        setTurn('done');
        setBusy(false);
        setTimeout(() => onWin(), 800);
        return;
      }
      if (pNewHp <= 0) {
        setTurn('done');
        setBusy(false);
        setTimeout(() => onLose(), 800);
        return;
      }
      setTurn('player');
      setBusy(false);
    }, 700);
  }, [enemy, enemyHp, playerHp, turn, busy, bonus, strikeBonus, shieldBonus, onWin, onLose]);

  if (!enemy) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={combatStyles.overlay} onPress={onClose}>
        <View style={combatStyles.card} onStartShouldSetResponder={() => true}>
          <Text style={combatStyles.header}>COMBAT</Text>

          {/* Enemy */}
          <View style={combatStyles.enemyBox}>
            <Text style={combatStyles.enemyIcon}>{enemy.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={combatStyles.enemyName}>{enemy.name}</Text>
              <Text style={combatStyles.enemyTier}>{enemy.tier.toUpperCase()}</Text>
              <HpBar hp={enemyHp} max={enemy.maxHp} color={THEME.error} />
            </View>
          </View>

          {/* Player */}
          <View style={{ marginTop: 16 }}>
            <Text style={combatStyles.youLabel}>YOU · STRIKE Lv{strikeLevel} · SHIELD Lv{shieldLevel}</Text>
            <HpBar hp={playerHp} max={maxPlayerHp} color={THEME.success} />
          </View>

          {/* Log */}
          <View style={combatStyles.logBox}>
            {log.map((line, i) => (
              <Text key={i} style={[combatStyles.logLine, { opacity: 1 - i * 0.15 }]}>{line}</Text>
            ))}
          </View>

          {/* Actions */}
          {turn !== 'done' ? (
            <View style={combatStyles.actions}>
              <TouchableOpacity
                style={[combatStyles.actionBtn, { backgroundColor: THEME.primary }]}
                onPress={playerAttack}
                disabled={busy || turn !== 'player'}
              >
                <Text style={combatStyles.actionText}>⚔️ Attack</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[combatStyles.actionBtn, { backgroundColor: THEME.bgCard, borderWidth: 1, borderColor: THEME.border }]}
                onPress={playerDefend}
                disabled={busy || turn !== 'player'}
              >
                <Text style={combatStyles.actionText}>🛡️ Defend</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={combatStyles.doneText}>Battle over...</Text>
          )}
        </View>
      </Pressable>
    </Modal>
  );
}

function HpBar({ hp, max, color }: { hp: number; max: number; color: string }) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return (
    <View style={combatStyles.hpTrack}>
      <View style={[combatStyles.hpFill, { width: `${pct}%`, backgroundColor: color }]} />
      <Text style={combatStyles.hpText}>{hp} / {max}</Text>
    </View>
  );
}

const combatStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: THEME.bgElevated,
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderColor: THEME.error,
  },
  header: {
    fontSize: 13,
    fontWeight: '800',
    color: THEME.error,
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 16,
  },
  enemyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: THEME.bgCard,
    borderRadius: 16,
    padding: 16,
  },
  enemyIcon: { fontSize: 48 },
  enemyName: { fontSize: 18, fontWeight: '700', color: THEME.text },
  enemyTier: { fontSize: 11, color: THEME.textMuted, fontWeight: '600', letterSpacing: 1, marginBottom: 8 },
  youLabel: { fontSize: 11, color: THEME.textMuted, fontWeight: '700', letterSpacing: 1, marginBottom: 6 },
  hpTrack: {
    height: 24,
    backgroundColor: THEME.bg,
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
    position: 'relative',
  },
  hpFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderRadius: 12,
  },
  hpText: {
    textAlign: 'center',
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    zIndex: 1,
  },
  logBox: {
    marginTop: 16,
    minHeight: 80,
    backgroundColor: THEME.bg,
    borderRadius: 12,
    padding: 12,
  },
  logLine: {
    fontSize: 13,
    color: THEME.textDim,
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  actionText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  doneText: { textAlign: 'center', color: THEME.textDim, marginTop: 16, fontSize: 15, fontWeight: '600' },
});
