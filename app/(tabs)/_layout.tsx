import { Tabs } from 'expo-router';
import { Globe, Swords, User, Trophy } from 'lucide-react-native';
import { THEME } from '@/lib/constants';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: THEME.bgElevated,
          borderTopColor: THEME.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: THEME.primary,
        tabBarInactiveTintColor: THEME.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'World',
          tabBarIcon: ({ size, color }) => <Globe size={size} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="quests"
        options={{
          title: 'Quests',
          tabBarIcon: ({ size, color }) => <Swords size={size} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="character"
        options={{
          title: 'Hero',
          tabBarIcon: ({ size, color }) => <User size={size} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{
          title: 'Ranks',
          tabBarIcon: ({ size, color }) => <Trophy size={size} color={color} strokeWidth={2} />,
        }}
      />
    </Tabs>
  );
}
