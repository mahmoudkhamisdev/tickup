import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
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

  // Gentle breathing sway matching the Dribbble garden idle loop
  const swayScale = useSharedValue(1);
  const bubbleFloat = useSharedValue(0);
  const tapBounce = useSharedValue(1);

  useEffect(() => {
    swayScale.value = withRepeat(
      withSequence(
        withTiming(1.022, { duration: 2400, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    bubbleFloat.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [swayScale, bubbleFloat]);

  const darkOpacity = useSharedValue(theme === 'dark' ? 1 : 0);

  useEffect(() => {
    darkOpacity.value = withTiming(theme === 'dark' ? 1 : 0, { duration: 320 });
  }, [theme, darkOpacity]);

  const gardenStyle = useAnimatedStyle(() => ({
    transform: [{ scale: swayScale.value * tapBounce.value }],
  }));

  const darkGardenStyle = useAnimatedStyle(() => ({
    opacity: darkOpacity.value,
  }));

  const bubbleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bubbleFloat.value }],
  }));

  const handlePressMascot = () => {
    triggerLightHaptic(hapticsEnabled);
    tapBounce.value = withSequence(
      withSpring(0.97, { damping: 14, stiffness: 320 }),
      withSpring(1, { damping: 12, stiffness: 240 })
    );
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
        <Animated.View style={gardenStyle} className="h-full w-full">
          <Image
            source={GARDEN_LIGHT}
            resizeMode="cover"
            className="h-full w-full"
          />
          <Animated.Image
            source={GARDEN_DARK}
            resizeMode="cover"
            style={[
              {
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                width: '100%',
                height: '100%',
              },
              darkGardenStyle,
            ]}
          />
        </Animated.View>

        {/* Dribbble-matched floating soft light-blue speech bubble ("•••") */}
        <Animated.View
          style={bubbleStyle}
          className="absolute right-[19%] top-[36%] items-center"
        >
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
        </Animated.View>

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
