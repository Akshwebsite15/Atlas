import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { THEME, AVATARS, FACTIONS } from '../lib/constants';
import { AvatarKey, FactionKey } from '../lib/types';
import { useGame } from '../context/GameContext';

export function OnboardingScreen() {
  const { createPlayer } = useGame();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<AvatarKey | null>(null);
  const [faction, setFaction] = useState<FactionKey | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStart = async () => {
    if (name.trim() && avatar && faction) {
      setCreating(true);
      setError(null);
      const result = await createPlayer(name.trim(), avatar, faction);
      if (!result.success) {
        setError(result.error || 'Something went wrong.');
        setCreating(false);
      }
    }
  };

  return (
    <ScrollView style={obStyles.screen} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
      {/* Step 0: Welcome */}
      {step === 0 && (
        <View style={obStyles.step}>
          <Text style={obStyles.logo}>🌐</Text>
          <Text style={obStyles.title}>Project Atlas AI</Text>
          <Text style={obStyles.tagline}>A living world. Your story. Infinite adventure.</Text>
          <Text style={obStyles.body}>
            Explore a world that changes every day. Discover hidden ruins, ancient portals, and lost technology. Complete AI-generated quests. Build your legend.
          </Text>
          <TouchableOpacity style={obStyles.btn} onPress={() => setStep(1)}>
            <Text style={obStyles.btnText}>Begin Your Journey</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Step 1: Name */}
      {step === 1 && (
        <View style={obStyles.step}>
          <Text style={obStyles.stepLabel}>Step 1 of 3</Text>
          <Text style={obStyles.title}>Choose your name</Text>
          <Text style={obStyles.body}>Your name will appear on the global leaderboard.</Text>
          <TextInput
            style={obStyles.input}
            placeholder="Enter hero name..."
            placeholderTextColor={THEME.textMuted}
            value={name}
            onChangeText={(v) => { setName(v); setError(null); }}
            maxLength={20}
            autoCapitalize="none"
          />
          <View style={obStyles.btnRow}>
            <TouchableOpacity style={obStyles.btnBack} onPress={() => setStep(0)}>
              <Text style={obStyles.btnBackText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[obStyles.btn, !name.trim() && obStyles.btnDisabled]}
              disabled={!name.trim()}
              onPress={() => setStep(2)}
            >
              <Text style={obStyles.btnText}>Next</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Step 2: Avatar */}
      {step === 2 && (
        <View style={obStyles.step}>
          <Text style={obStyles.stepLabel}>Step 2 of 3</Text>
          <Text style={obStyles.title}>Choose your path</Text>
          <Text style={obStyles.body}>Your class determines your unique bonuses.</Text>
          {AVATARS.map((a) => (
            <Pressable
              key={a.key}
              style={[obStyles.optionCard, avatar === a.key && obStyles.optionSelected]}
              onPress={() => setAvatar(a.key)}
            >
              <Text style={obStyles.optionIcon}>{a.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={obStyles.optionTitle}>{a.label}</Text>
                <Text style={obStyles.optionBlurb}>{a.blurb}</Text>
              </View>
              {avatar === a.key && <Text style={obStyles.checkMark}>✓</Text>}
            </Pressable>
          ))}
          <View style={obStyles.btnRow}>
            <TouchableOpacity style={obStyles.btnBack} onPress={() => setStep(1)}>
              <Text style={obStyles.btnBackText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[obStyles.btn, !avatar && obStyles.btnDisabled]}
              disabled={!avatar}
              onPress={() => setStep(3)}
            >
              <Text style={obStyles.btnText}>Next</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Step 3: Faction */}
      {step === 3 && (
        <View style={obStyles.step}>
          <Text style={obStyles.stepLabel}>Step 3 of 3</Text>
          <Text style={obStyles.title}>Join a faction</Text>
          <Text style={obStyles.body}>Your faction shapes your story in the world of Atlas.</Text>
          {FACTIONS.map((f) => (
            <Pressable
              key={f.key}
              style={[obStyles.optionCard, faction === f.key && obStyles.optionSelected]}
              onPress={() => setFaction(f.key)}
            >
              <Text style={obStyles.optionIcon}>{f.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={obStyles.optionTitle}>{f.label}</Text>
                <Text style={obStyles.optionBlurb}>{f.blurb}</Text>
              </View>
              {faction === f.key && <Text style={obStyles.checkMark}>✓</Text>}
            </Pressable>
          ))}
          {error && <Text style={obStyles.errorText}>{error}</Text>}
          <View style={obStyles.btnRow}>
            <TouchableOpacity style={obStyles.btnBack} onPress={() => setStep(2)} disabled={creating}>
              <Text style={obStyles.btnBackText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[obStyles.btn, (!faction || creating) && obStyles.btnDisabled]}
              disabled={!faction || creating}
              onPress={handleStart}
            >
              {creating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={obStyles.btnText}>Enter Atlas</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const obStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: THEME.bg },
  step: { alignItems: 'center', paddingVertical: 24 },
  logo: { fontSize: 72, marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '700', color: THEME.text, textAlign: 'center', marginBottom: 8 },
  tagline: { fontSize: 16, color: THEME.accent, fontWeight: '600', textAlign: 'center', marginBottom: 20 },
  body: { fontSize: 14, color: THEME.textDim, textAlign: 'center', lineHeight: 20, marginBottom: 24, maxWidth: 280 },
  stepLabel: { fontSize: 12, color: THEME.textMuted, fontWeight: '700', letterSpacing: 2, marginBottom: 12 },
  input: {
    backgroundColor: THEME.bgElevated,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 16,
    color: THEME.text,
    borderWidth: 1,
    borderColor: THEME.border,
    width: '100%',
    maxWidth: 320,
    marginBottom: 24,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: THEME.bgCard,
    borderRadius: 16,
    padding: 16,
    width: '100%',
    maxWidth: 320,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  optionSelected: {
    borderColor: THEME.primary,
    backgroundColor: THEME.primary + '15',
  },
  optionIcon: { fontSize: 32 },
  optionTitle: { fontSize: 16, fontWeight: '700', color: THEME.text, marginBottom: 4 },
  optionBlurb: { fontSize: 13, color: THEME.textDim, lineHeight: 18 },
  checkMark: { fontSize: 20, color: THEME.primary, fontWeight: '700' },
  btn: {
    backgroundColor: THEME.primary,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  btnDisabled: { backgroundColor: THEME.border },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  btnBack: {
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  btnBackText: { color: THEME.textDim, fontWeight: '600', fontSize: 16 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  errorText: { color: THEME.error, fontSize: 14, fontWeight: '600', marginBottom: 12, textAlign: 'center' },
});
