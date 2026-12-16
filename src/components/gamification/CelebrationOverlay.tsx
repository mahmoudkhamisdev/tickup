import { ChevronLeft } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Dimensions, Image, Pressable, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';
import { useUserStore } from '../../store/useUserStore';
import type { CelebrationPayload } from '../../types';
import { triggerSuccessHaptic } from '../../utils/haptics';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { GoldCoinIcon } from './GoldCoinIcon';

const MASCOT_CELEBRATE = require('../../../assets/images/mascot-celebrate.png');

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ConfettiPiece {
  id: number;
  dx: number;
  dy: number;
  rotate: number;
  w: number;
  h: number;
  colorIndex: number;
  delay: number;
  isCircle?: boolean;
}

const CONFETTI_PIECES: ConfettiPiece[] = [
  { id: 1, dx: -128, dy: -150, rotate: -38, w: 12, h: 6, colorIndex: 0, delay: 40 },
  { id: 2, dx: -94, dy: -188, rotate: 24, w: 9, h: 9, colorIndex: 1, delay: 70 },
  { id: 3, dx: -24, dy: -206, rotate: -14, w: 10, h: 10, colorIndex: 2, delay: 20, isCircle: true },
  { id: 4, dx: 46, dy: -195, rotate: 42, w: 12, h: 6, colorIndex: 3, delay: 90 },
  { id: 5, dx: 112, dy: -165, rotate: -52, w: 10, h: 10, colorIndex: 4, delay: 50 },
  { id: 6, dx: 142, dy: -96, rotate: 30, w: 13, h: 6, colorIndex: 0, delay: 110 },
  { id: 7, dx: -145, dy: -66, rotate: 58, w: 11, h: 6, colorIndex: 2, delay: 60 },
  { id: 8, dx: -130, dy: 28, rotate: -35, w: 12, h: 7, colorIndex: 3, delay: 130 },
  { id: 9, dx: 128, dy: 34, rotate: 64, w: 11, h: 7, colorIndex: 1, delay: 100 },
  { id: 10, dx: -82, dy: 82, rotate: 20, w: 8, h: 8, colorIndex: 4, delay: 140, isCircle: true },
  { id: 11, dx: 88, dy: 76, rotate: -48, w: 10, h: 6, colorIndex: 0, delay: 120 },
  { id: 12, dx: 14, dy: -158, rotate: 16, w: 8, h: 8, colorIndex: 1, delay: 80, isCircle: true },
  { id: 13, dx: -60, dy: -135, rotate: -22, w: 11, h: 5, colorIndex: 4, delay: 30 },
  { id: 14, dx: 74, dy: -124, rotate: 48, w: 9, h: 9, colorIndex: 2, delay: 95 },
];

function ConfettiBurstItem({
  piece,
  color,
}: {
  piece: ConfettiPiece;
  color: string;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      piece.delay,
      withSpring(1, { damping: 11, stiffness: 90, mass: 0.7 })
    );
  }, [piece.delay, progress]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: progress.value < 0.05 ? 0 : 1,
    transform: [
      { translateX: piece.dx * progress.value },
      { translateY: piece.dy * progress.value },
      { rotate: `${piece.rotate * progress.value}deg` },
      { scale: 0.4 + 0.6 * progress.value },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: piece.w,
          height: piece.h,
          borderRadius: piece.isCircle ? 999 : 2.5,
          backgroundColor: color,
        },
        animStyle,
      ]}
    />
  );
}

function RadialSunburst() {
  const [rayColor] = useCSSVariable(['--color-celebration-ray']);
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 28000, easing: Easing.linear }),
      -1,
      false
    );
  }, [rotation]);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const rayCount = 16;
  const size = Math.max(SCREEN_WIDTH, SCREEN_HEIGHT) * 1.45;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2;

  const rays = Array.from({ length: rayCount }, (_, i) => {
    const startAngle = ((i * 360) / rayCount) * (Math.PI / 180);
    const endAngle = (((i + 0.5) * 360) / rayCount) * (Math.PI / 180);
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    return `M ${cx} ${cy} L ${x1} ${y1} L ${x2} ${y2} Z`;
  });

  return (
    <View
      pointerEvents="none"
      className="absolute inset-0 items-center justify-center overflow-hidden"
    >
      <Animated.View style={spinStyle}>
        <Svg width={size} height={size}>
          {rays.map((d, idx) => (
            <Path key={idx} d={d} fill={String(rayColor ?? '')} />
          ))}
        </Svg>
      </Animated.View>
    </View>
  );
}

export interface CelebrationOverlayProps {
  payload: CelebrationPayload;
  onDone: () => void;
}

export function CelebrationOverlay({
  payload,
  onDone,
}: CelebrationOverlayProps) {
  const insets = useSafeAreaInsets();
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);

  const [primaryFg, c1, c2, c3, c4, c5] = useCSSVariable([
    '--color-primary-foreground',
    '--color-confetti-1',
    '--color-confetti-2',
    '--color-confetti-3',
    '--color-confetti-4',
    '--color-confetti-5',
  ]);

  const confettiPalette = [c1, c2, c3, c4, c5].map((c) => String(c ?? ''));

  const mascotY = useSharedValue(48);
  const mascotScaleX = useSharedValue(0.82);
  const mascotScaleY = useSharedValue(0.82);
  const rewardScale = useSharedValue(0.6);

  useEffect(() => {
    triggerSuccessHaptic(hapticsEnabled);

    // Dribbble-matched anticipation squash -> high celebratory jump -> joyful hover
    mascotY.value = withSequence(
      withTiming(16, { duration: 110, easing: Easing.out(Easing.quad) }),
      withSpring(-24, { damping: 9, stiffness: 180 }),
      withRepeat(
        withSequence(
          withTiming(-8, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
          withTiming(-20, { duration: 1100, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    mascotScaleX.value = withSequence(
      withTiming(1.12, { duration: 110 }),
      withSpring(0.94, { damping: 10, stiffness: 200 }),
      withSpring(1, { damping: 12, stiffness: 180 })
    );

    mascotScaleY.value = withSequence(
      withTiming(0.86, { duration: 110 }),
      withSpring(1.1, { damping: 10, stiffness: 200 }),
      withSpring(1, { damping: 12, stiffness: 180 })
    );

    rewardScale.value = withDelay(
      200,
      withSpring(1, { damping: 10, stiffness: 220 })
    );
  }, [hapticsEnabled, mascotScaleX, mascotScaleY, mascotY, rewardScale]);

  const mascotAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: mascotY.value },
      { scaleX: mascotScaleX.value },
      { scaleY: mascotScaleY.value },
    ],
  }));

  const rewardAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: rewardScale.value }],
  }));

  return (
    <View className="flex-1 bg-celebration-bg overflow-hidden">
      <RadialSunburst />

      {/* Top Back Button — Dribbble golden-yellow rounded-square bevel */}
      <View
        style={{ paddingTop: Math.max(insets.top + 12, 24) }}
        className="px-5 z-10 flex-row items-center justify-between"
      >
        <Pressable
          onPress={onDone}
          accessibilityRole="button"
          accessibilityLabel="Close celebration"
          className="h-11 w-11 items-center justify-center rounded-md bg-primary-bright border-b-[3px] border-primary-bevel shadow-sm"
        >
          <ChevronLeft
            size={22}
            color={String(primaryFg ?? '')}
            strokeWidth={2.8}
          />
        </Pressable>

        {payload.leveledUp && payload.newLevel ? (
          <Badge variant="default" className="px-3.5 py-1.5 border border-primary-bevel/40">
            Level {payload.newLevel} Reached!
          </Badge>
        ) : null}
      </View>

      {/* Center Stage: Jumping 3D Puppy Mascot + Bursting Confetti + Reward */}
      <View className="flex-1 items-center justify-center px-6">
        <View className="items-center justify-center mb-4">
          {CONFETTI_PIECES.map((piece) => (
            <ConfettiBurstItem
              key={piece.id}
              piece={piece}
              color={confettiPalette[piece.colorIndex] ?? ''}
            />
          ))}

          <Animated.View style={mascotAnimStyle}>
            <Image
              source={MASCOT_CELEBRATE}
              resizeMode="contain"
              className="h-[250px] w-[230px]"
            />
          </Animated.View>
        </View>

        {/* Gold Coin + Bold Olive-Gold "+210" */}
        <Animated.View
          style={rewardAnimStyle}
          className="flex-row items-center justify-center gap-2.5 mt-2 mb-3"
        >
          <GoldCoinIcon size={36} />
          <Text className="font-black-display text-3xl text-xp-text tracking-tight">
            +{payload.xpEarned}
          </Text>
        </Animated.View>

        {/* Exact Dribbble Headline Copy */}
        <Animated.View
          entering={FadeInUp.delay(240).springify().damping(16)}
          className="items-center px-4"
        >
          <Text className="font-display text-xl text-foreground text-center leading-snug">
            Great job! You crushed{'\n'}today’s task 🎉
          </Text>
          <Text
            numberOfLines={2}
            className="font-body-semibold text-sm text-foreground-secondary text-center mt-2.5 max-w-[280px]"
          >
            {payload.taskTitle}
          </Text>
        </Animated.View>
      </View>

      {/* Bottom White Tactile "Done" Button — Exact Dribbble Screen 2 */}
      <Animated.View
        entering={FadeInUp.delay(320).springify().damping(18)}
        style={{ paddingBottom: Math.max(insets.bottom + 16, 28) }}
        className="px-5"
      >
        <Button
          variant="surface"
          size="lg"
          onPress={onDone}
          className="w-full rounded-xl bg-surface border-b-[4px] border-border"
          textClassName="font-display text-base text-foreground"
        >
          Done
        </Button>
      </Animated.View>
    </View>
  );
}
