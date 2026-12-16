import { ChevronLeft } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Dimensions, Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';
import { useUserStore } from '../../store/useUserStore';
import type { CelebrationPayload } from '../../types';
import { triggerSuccessHaptic } from '../../utils/haptics';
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
  { id: 1, dx: -124, dy: -146, rotate: -38, w: 12, h: 6, colorIndex: 0 },
  { id: 2, dx: -90, dy: -178, rotate: 24, w: 9, h: 9, colorIndex: 1 },
  { id: 3, dx: -22, dy: -196, rotate: -14, w: 9, h: 9, colorIndex: 2, isCircle: true },
  { id: 4, dx: 44, dy: -186, rotate: 42, w: 12, h: 6, colorIndex: 3 },
  { id: 5, dx: 108, dy: -158, rotate: -52, w: 10, h: 10, colorIndex: 4 },
  { id: 6, dx: 138, dy: -88, rotate: 30, w: 12, h: 6, colorIndex: 0 },
  { id: 7, dx: -138, dy: -62, rotate: 58, w: 11, h: 6, colorIndex: 2 },
  { id: 8, dx: -124, dy: 28, rotate: -35, w: 11, h: 6, colorIndex: 3 },
  { id: 9, dx: 124, dy: 34, rotate: 64, w: 10, h: 6, colorIndex: 1 },
  { id: 10, dx: -78, dy: 82, rotate: 20, w: 8, h: 8, colorIndex: 4, isCircle: true },
  { id: 11, dx: 84, dy: 74, rotate: -48, w: 10, h: 6, colorIndex: 0 },
  { id: 12, dx: 14, dy: -152, rotate: 16, w: 8, h: 8, colorIndex: 1, isCircle: true },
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

      {/* Top-Left Golden Back Button Only — matches reference image 1:1 */}
      <View
        style={{ paddingTop: Math.max(insets.top + 12, 24) }}
        className="px-5 z-10 flex-row items-center"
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
      </View>

      {/* Center Stage: Jumping 3D Puppy Mascot + Curling Ribbons & Confetti + Reward */}
      <View className="flex-1 items-center justify-center px-6">
        <View className="items-center justify-center mb-3">
          {/* Curling SVG Ribbons matching the left phone in reference image */}
          <Svg
            width={320}
            height={320}
            viewBox="0 0 320 320"
            style={{ position: 'absolute' }}
          >
            <Path
              d="M58 64 C44 82, 72 94, 54 114"
              stroke={confettiPalette[2]}
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M44 218 C62 204, 48 184, 68 172"
              stroke={confettiPalette[1]}
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M262 72 C248 90, 276 106, 258 126"
              stroke={confettiPalette[0]}
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M242 246 C258 232, 246 210, 272 204"
              stroke={confettiPalette[0]}
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M276 154 C290 168, 266 184, 286 196"
              stroke={confettiPalette[2]}
              strokeWidth={3.5}
              strokeLinecap="round"
              fill="none"
            />
          </Svg>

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
            className="h-[264px] w-[240px]"
          />
        </View>

        {/* Gold Coin + Bold Olive-Gold "+210" */}
        <View className="flex-row items-center justify-center gap-2.5 mt-3 mb-4">
          <GoldCoinIcon size={38} />
          <Text className="font-black-display text-3xl text-xp-text tracking-tight">
            +{payload.xpEarned}
          </Text>
        </View>

        {/* Exact Reference Copy */}
        <Text className="font-black-display text-xl text-foreground text-center leading-snug px-2">
          Great job! You crushed{'\n'}today’s task 🎉
        </Text>
      </View>

      {/* Bottom White Tactile "Done" Button — Exact Reference Left Phone */}
      <View
        style={{ paddingBottom: Math.max(insets.bottom + 16, 28) }}
        className="px-5"
      >
        <Button
          variant="surface"
          size="lg"
          onPress={onDone}
          className="w-full rounded-xl bg-surface border-b-[4px] border-border"
          textClassName="font-display text-base text-xp-text"
        >
          Done
        </Button>
      </View>
    </View>
  );
}
