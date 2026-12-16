import { ChevronLeft } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Dimensions, Image, Pressable, Text, View } from 'react-native';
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
  isCircle?: boolean;
}

const CONFETTI_PIECES: ConfettiPiece[] = [
  { id: 1, dx: -128, dy: -150, rotate: -38, w: 12, h: 6, colorIndex: 0 },
  { id: 2, dx: -94, dy: -188, rotate: 24, w: 9, h: 9, colorIndex: 1 },
  { id: 3, dx: -24, dy: -206, rotate: -14, w: 10, h: 10, colorIndex: 2, isCircle: true },
  { id: 4, dx: 46, dy: -195, rotate: 42, w: 12, h: 6, colorIndex: 3 },
  { id: 5, dx: 112, dy: -165, rotate: -52, w: 10, h: 10, colorIndex: 4 },
  { id: 6, dx: 142, dy: -96, rotate: 30, w: 13, h: 6, colorIndex: 0 },
  { id: 7, dx: -145, dy: -66, rotate: 58, w: 11, h: 6, colorIndex: 2 },
  { id: 8, dx: -130, dy: 28, rotate: -35, w: 12, h: 7, colorIndex: 3 },
  { id: 9, dx: 128, dy: 34, rotate: 64, w: 11, h: 7, colorIndex: 1 },
  { id: 10, dx: -82, dy: 82, rotate: 20, w: 8, h: 8, colorIndex: 4, isCircle: true },
  { id: 11, dx: 88, dy: 76, rotate: -48, w: 10, h: 6, colorIndex: 0 },
  { id: 12, dx: 14, dy: -158, rotate: 16, w: 8, h: 8, colorIndex: 1, isCircle: true },
  { id: 13, dx: -60, dy: -135, rotate: -22, w: 11, h: 5, colorIndex: 4 },
  { id: 14, dx: 74, dy: -124, rotate: 48, w: 9, h: 9, colorIndex: 2 },
];

function RadialSunburst() {
  const [rayColor] = useCSSVariable(['--color-celebration-ray']);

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
      <Svg width={size} height={size}>
        {rays.map((d, idx) => (
          <Path key={idx} d={d} fill={String(rayColor ?? '')} />
        ))}
      </Svg>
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

  useEffect(() => {
    triggerSuccessHaptic(hapticsEnabled);
  }, [hapticsEnabled]);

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

      {/* Center Stage: Static 3D Puppy Mascot + Static Confetti + Reward */}
      <View className="flex-1 items-center justify-center px-6">
        <View className="items-center justify-center mb-4">
          {CONFETTI_PIECES.map((piece) => (
            <View
              key={piece.id}
              style={{
                position: 'absolute',
                width: piece.w,
                height: piece.h,
                borderRadius: piece.isCircle ? 999 : 2.5,
                backgroundColor: confettiPalette[piece.colorIndex] ?? '',
                transform: [
                  { translateX: piece.dx },
                  { translateY: piece.dy },
                  { rotate: `${piece.rotate}deg` },
                ],
              }}
            />
          ))}

          <Image
            source={MASCOT_CELEBRATE}
            resizeMode="contain"
            className="h-[250px] w-[230px]"
          />
        </View>

        {/* Gold Coin + Bold Olive-Gold "+210" */}
        <View className="flex-row items-center justify-center gap-2.5 mt-2 mb-3">
          <GoldCoinIcon size={36} />
          <Text className="font-black-display text-3xl text-xp-text tracking-tight">
            +{payload.xpEarned}
          </Text>
        </View>

        {/* Exact Dribbble Headline Copy */}
        <View className="items-center px-4">
          <Text className="font-display text-xl text-foreground text-center leading-snug">
            Great job! You crushed{'\n'}today’s task 🎉
          </Text>
          <Text
            numberOfLines={2}
            className="font-body-semibold text-sm text-foreground-secondary text-center mt-2.5 max-w-[280px]"
          >
            {payload.taskTitle}
          </Text>
        </View>
      </View>

      {/* Bottom White Tactile "Done" Button — Exact Dribbble Screen 2 */}
      <View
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
      </View>
    </View>
  );
}
