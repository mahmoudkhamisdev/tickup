import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView } from 'expo-video';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCSSVariable, useUniwind } from 'uniwind';
import { useUserStore } from '../../store/useUserStore';
import { triggerLightHaptic } from '../../utils/haptics';

const GARDEN_VIDEO = require('../../../assets/videos/mascot-garden.mp4');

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

  const player = useVideoPlayer(GARDEN_VIDEO, (instance) => {
    instance.loop = true;
    instance.muted = true;
    instance.play();
  });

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
        <View pointerEvents="none" className="h-full w-full">
          <VideoView
            player={player}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            nativeControls={false}
            allowsPictureInPicture={false}
          />
        </View>

        {theme === 'dark' ? (
          <View
            pointerEvents="none"
            className="absolute inset-0 bg-backdrop/45"
          />
        ) : null}

        {/* Subtle interactive pill beneath the video's built-in speech bubble */}
        <View className="absolute right-[14%] top-[44%]">
          <View className="rounded-pill bg-surface/90 px-2.5 py-0.5 border border-border/60 shadow-sm">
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
