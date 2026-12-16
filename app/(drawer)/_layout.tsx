import { Drawer } from 'expo-router/drawer';
import React from 'react';
import { useCSSVariable } from 'uniwind';
import { CustomSidebarDrawer } from '../../src/components/navigation/CustomSidebarDrawer';

export default function DrawerLayout() {
  const drawerBg = useCSSVariable('--color-drawer-bg');

  return (
    <Drawer
      drawerContent={(props) => <CustomSidebarDrawer {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: {
          width: 304,
          backgroundColor: String(drawerBg ?? ''),
        },
        swipeEdgeWidth: 32,
      }}
    >
      <Drawer.Screen name="(tabs)" options={{ title: 'TickUp' }} />
    </Drawer>
  );
}
