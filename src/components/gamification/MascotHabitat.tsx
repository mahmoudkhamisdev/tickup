import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useCSSVariable, useUniwind } from 'uniwind';
import { useUserStore } from '../../store/useUserStore';
import { triggerLightHaptic } from '../../utils/haptics';

const GARDEN_LIGHT = require('../../../assets/images/mascot-garden-light.jpg');
const GARDEN_DARK = require('../../../assets/images/mascot-garden-dark.jpg');

export interface MascotHabitatProps {
  height?: number;
  onOpenCoach: () => void;
}

export function MascotHabitat({
  height = 290,
  onOpenCoach,
}: MascotHabitatProps) {
  const { theme } = useUniwind();
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);
  const homeStart = useCSSVariable('--color-home-gradient-start');

  const handlePressMascot = () => {
    triggerLightHaptic(hapticsEnabled);
    onOpenCoach();
  };

  return (
    <View style={{ height }} className="w-full overflow-hidden bg-background">
      <Pressable
        onPress={handlePressMascot}
        accessibilityRole="button"
        accessibilityLabel="Chat with Mochi AI Coach"
        className="flex-1"
      >
        <View className="h-full w-full">
          <Image
            source={theme === 'dark' ? GARDEN_DARK : GARDEN_LIGHT}
            resizeMode="cover"
            className="h-full w-full"
          />
        </View>

        {/* Dribbble-matched floating soft light-blue speech bubble ("•••") */}
        <View className="absolute right-[19%] top-[36%] items-center">
          <View className="flex-row items-center gap-1 rounded-pill bg-speech-bubble px-3.5 py-2 shadow-sm border border-on-dark/50">
            <View className="h-1.5 w-1.5 rounded-pill bg-on-dark" />
            <View className="h-1.5 w-1.5 rounded-pill bg-on-dark opacity-90" />
            <View className="h-1.5 w-1.5 rounded-pill bg-on-dark opacity-80" />
          </View>
          <View className="self-start ml-2 -mt-1 h-2.5 w-2.5 rotate-45 rounded-xs bg-speech-bubble" />
          <View className="mt-1 rounded-pill bg-surface/85 px-2 py-0.5 border border-border/50">
            <Text className="font-heading text-2xs text-foreground">
              Ask Mochi
            </Text>
          </View>
        </View>

        {/* Smooth seamless fade into Home lime gradient below */}
        <LinearGradient
          pointerEvents="none"
          colors={['transparent', String(homeStart ?? '')]}
          locations={[0.45, 1]}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 76,
          }}
        />
      </Pressable>
    </View>
  );
}
