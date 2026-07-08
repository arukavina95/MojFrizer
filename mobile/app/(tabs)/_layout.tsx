import { Tabs } from 'expo-router';
import React from 'react';

import { TabBarIcon } from '@/components/navigation/TabBarIcon';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { strings } from '@/lib/strings';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  const theme = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.tint,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: { backgroundColor: theme.surface, borderTopColor: theme.border },
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: strings.tabs.pocetna,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'home' : 'home-outline'} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="usluge"
        options={{
          title: strings.tabs.usluge,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'cut' : 'cut-outline'} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="termini"
        options={{
          title: strings.tabs.termini,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'calendar' : 'calendar-outline'} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: strings.tabs.profil,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'person' : 'person-outline'} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
