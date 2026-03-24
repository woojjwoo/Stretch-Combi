import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#534AB7',
        tabBarInactiveTintColor: '#888',
        tabBarStyle: { borderTopWidth: 0.5, borderTopColor: '#e0e0e0' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Stretches', tabBarIcon: () => null }}
      />
    </Tabs>
  );
}
