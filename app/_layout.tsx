import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { GameProvider, useGame } from '@/context/GameContext';
import { OnboardingScreen } from '@/components/OnboardingScreen';
import { THEME } from '@/lib/constants';

function AppContent() {
  const { player, loading } = useGame();
  useFrameworkReady();

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={THEME.primary} />
      </View>
    );
  }

  if (!player) {
    return <OnboardingScreen />;
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}

export default function RootLayout() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: THEME.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
