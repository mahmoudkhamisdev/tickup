import '../global.css';

import {
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Uniwind, useCSSVariable, useUniwind } from 'uniwind';
import { MascotCoachDrawer } from '../src/components/gamification/MascotCoachDrawer';
import { ThemeTokenRegistry } from '../src/components/ui/ThemeTokenRegistry';
import { useUserStore } from '../src/store/useUserStore';

export default function RootLayout() {
  const { theme } = useUniwind();
  const themePreference = useUserStore((s) => s.themePreference);
  const primaryFg = useCSSVariable('--color-primary-foreground');

  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
  });

  useEffect(() => {
    Uniwind.setTheme(themePreference);
  }, [themePreference]);

  if (!fontsLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-create-bg">
        <ActivityIndicator size="large" color={String(primaryFg ?? '')} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        <ThemeTokenRegistry />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'none',
          }}
        >
          <Stack.Screen name="(drawer)" />
          <Stack.Screen
            name="create-task"
            options={{
              presentation: 'card',
              animation: 'none',
            }}
          />
          <Stack.Screen
            name="celebration"
            options={{
              presentation: 'fullScreenModal',
              animation: 'none',
            }}
          />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="settings" />
        </Stack>
        <MascotCoachDrawer />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
