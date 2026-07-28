import AsyncStorage from '@react-native-async-storage/async-storage';
import { PlayerState } from './types';

const PLAYER_KEY = 'atlas_player_v1';
const LOCATIONS_KEY = 'atlas_discovered_v1';
const QUESTS_KEY = 'atlas_completed_quests_v1';

export async function loadPlayer(): Promise<PlayerState | null> {
  try {
    const raw = await AsyncStorage.getItem(PLAYER_KEY);
    return raw ? (JSON.parse(raw) as PlayerState) : null;
  } catch {
    return null;
  }
}

export async function savePlayer(player: PlayerState): Promise<void> {
  try {
    await AsyncStorage.setItem(PLAYER_KEY, JSON.stringify(player));
  } catch {
    // best-effort
  }
}

export async function loadDiscoveredLocations(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(LOCATIONS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export async function saveDiscoveredLocations(ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(LOCATIONS_KEY, JSON.stringify(ids));
  } catch {
    // best-effort
  }
}

export async function loadCompletedQuests(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(QUESTS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export async function saveCompletedQuests(ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(QUESTS_KEY, JSON.stringify(ids));
  } catch {
    // best-effort
  }
}
