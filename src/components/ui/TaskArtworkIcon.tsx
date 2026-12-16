import {
  Code2,
  Dumbbell,
  Music,
  Sparkles,
} from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';
import type { TaskIconKey, TaskIconTone } from '../../types';
import { cn } from '../../utils/cn';

const TILE_BG_CLASSES: Record<TaskIconTone, string> = {
  sky: 'bg-tile-sky',
  lavender: 'bg-tile-lavender',
  mint: 'bg-tile-mint',
  peach: 'bg-tile-peach',
  rose: 'bg-tile-rose',
  accent: 'bg-accent border-b-[4px] border-accent-bevel',
};

const SIZE_CLASSES = {
  sm: 'h-9 w-9 rounded-sm',
  md: 'h-12 w-12 rounded-md',
  lg: 'h-[86px] w-[86px] rounded-xl',
} as const;

export interface TaskArtworkIconProps {
  icon: TaskIconKey;
  tone: TaskIconTone;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}

export function TaskArtworkIcon({
  icon,
  tone,
  size = 'md',
  className,
}: TaskArtworkIconProps) {
  const [
    skyIcon,
    lavenderIcon,
    mintIcon,
    peachIcon,
    roseIcon,
    onDark,
    xpColor,
    secondaryColor,
    infoSoft,
    primaryColor,
    foregroundColor,
  ] = useCSSVariable([
    '--color-tile-sky-icon',
    '--color-tile-lavender-icon',
    '--color-tile-mint-icon',
    '--color-tile-peach-icon',
    '--color-tile-rose-icon',
    '--color-on-dark',
    '--color-xp',
    '--color-secondary',
    '--color-info-soft',
    '--color-primary',
    '--color-foreground',
  ]);

  const iconPx = size === 'lg' ? 54 : size === 'md' ? 30 : 20;

  const toneColorMap: Record<TaskIconTone, string> = {
    sky: String(skyIcon ?? ''),
    lavender: String(lavenderIcon ?? ''),
    mint: String(mintIcon ?? ''),
    peach: String(peachIcon ?? ''),
    rose: String(roseIcon ?? ''),
    accent: String(onDark ?? ''),
  };

  const primaryStroke = toneColorMap[tone];

  const renderGlyph = () => {
    switch (icon) {
      case 'water':
        return (
          <Svg width={iconPx} height={iconPx} viewBox="0 0 36 36" fill="none">
            <Rect
              x="14"
              y="3"
              width="8"
              height="4"
              rx="1.8"
              fill={String(skyIcon ?? '')}
            />
            <Rect
              x="11"
              y="7"
              width="14"
              height="24"
              rx="4.5"
              fill={String(infoSoft ?? '')}
              stroke={String(skyIcon ?? '')}
              strokeWidth="2.2"
            />
            <Path
              d="M12.2 19.5C14.5 17.8 16.8 20.6 19.2 19.2C21.3 18 22.8 18.8 23.8 19.5V27.5C23.8 29 22.6 30 21.2 30H14.8C13.4 30 12.2 29 12.2 27.5V19.5Z"
              fill={String(skyIcon ?? '')}
            />
            <Rect
              x="14.5"
              y="11"
              width="2.2"
              height="5"
              rx="1.1"
              fill={String(onDark ?? '')}
            />
          </Svg>
        );
      case 'book':
        return (
          <Svg width={iconPx} height={iconPx} viewBox="0 0 36 36" fill="none">
            <Path
              d="M6 10.5C6 8.8 7.5 7.5 9.3 7.8L17.5 9.4V27.8L9 26.2C7.3 25.9 6 24.4 6 22.7V10.5Z"
              fill={String(onDark ?? '')}
              stroke={String(lavenderIcon ?? '')}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <Path
              d="M30 10.5C30 8.8 28.5 7.5 26.7 7.8L18.5 9.4V27.8L27 26.2C28.7 25.9 30 24.4 30 22.7V10.5Z"
              fill={String(onDark ?? '')}
              stroke={String(lavenderIcon ?? '')}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <Path
              d="M10 13.2L14.8 14.1M10 17.5L14.8 18.4M26 13.2L21.2 14.1M26 17.5L21.2 18.4"
              stroke={String(lavenderIcon ?? '')}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <Path
              d="M22.5 8.6V16.5L24.5 14.8L26.5 16.5V8"
              fill={String(xpColor ?? '')}
            />
          </Svg>
        );
      case 'desk':
        return (
          <Svg width={iconPx} height={iconPx} viewBox="0 0 36 36" fill="none">
            <Rect
              x="7"
              y="7"
              width="17"
              height="12"
              rx="2.6"
              fill={String(onDark ?? '')}
              stroke={String(mintIcon ?? '')}
              strokeWidth="2.2"
            />
            <Rect
              x="13.5"
              y="19"
              width="4"
              height="4"
              fill={String(mintIcon ?? '')}
            />
            <Rect
              x="5"
              y="23"
              width="26"
              height="3.2"
              rx="1.6"
              fill={String(mintIcon ?? '')}
            />
            <Rect
              x="8.5"
              y="26.2"
              width="2.6"
              height="5"
              rx="1"
              fill={String(foregroundColor ?? '')}
              opacity={0.45}
            />
            <Rect
              x="24.9"
              y="26.2"
              width="2.6"
              height="5"
              rx="1"
              fill={String(foregroundColor ?? '')}
              opacity={0.45}
            />
            <Rect
              x="26.2"
              y="18.2"
              width="4.2"
              height="4.8"
              rx="1"
              fill={String(peachIcon ?? '')}
            />
            <Circle cx="28.3" cy="16.2" r="2.4" fill={String(secondaryColor ?? '')} />
          </Svg>
        );
      case 'flower':
        return (
          <Svg width={iconPx} height={iconPx} viewBox="0 0 48 48" fill="none">
            <Path
              d="M24 25V41"
              stroke={String(secondaryColor ?? '')}
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <Path
              d="M23.5 34.5C17.5 34.5 14 31.2 14.2 27.5C18.8 27.5 22.8 29.8 23.5 34.5Z"
              fill={String(secondaryColor ?? '')}
            />
            <Path
              d="M24.5 34.5C30.5 34.5 34 31.2 33.8 27.5C29.2 27.5 25.2 29.8 24.5 34.5Z"
              fill={String(secondaryColor ?? '')}
            />
            <Ellipse cx="24" cy="11.5" rx="4.2" ry="6.2" fill={String(onDark ?? '')} />
            <Ellipse cx="24" cy="24.5" rx="4.2" ry="6.2" fill={String(onDark ?? '')} />
            <Ellipse cx="17.2" cy="18" rx="6.2" ry="4.2" fill={String(onDark ?? '')} />
            <Ellipse cx="30.8" cy="18" rx="6.2" ry="4.2" fill={String(onDark ?? '')} />
            <Circle cx="19.2" cy="13.2" r="4.1" fill={String(onDark ?? '')} />
            <Circle cx="28.8" cy="13.2" r="4.1" fill={String(onDark ?? '')} />
            <Circle cx="19.2" cy="22.8" r="4.1" fill={String(onDark ?? '')} />
            <Circle cx="28.8" cy="22.8" r="4.1" fill={String(onDark ?? '')} />
            <Circle
              cx="24"
              cy="18"
              r="5.2"
              fill={String(primaryColor ?? '')}
              stroke={String(xpColor ?? '')}
              strokeWidth="1.6"
            />
          </Svg>
        );
      case 'workout':
        return <Dumbbell size={iconPx * 0.72} color={primaryStroke} strokeWidth={2.4} />;
      case 'meditate':
        return <Sparkles size={iconPx * 0.72} color={primaryStroke} strokeWidth={2.4} />;
      case 'code':
        return <Code2 size={iconPx * 0.72} color={primaryStroke} strokeWidth={2.4} />;
      case 'music':
        return <Music size={iconPx * 0.72} color={primaryStroke} strokeWidth={2.4} />;
    }
  };

  return (
    <View
      className={cn(
        'items-center justify-center',
        SIZE_CLASSES[size],
        TILE_BG_CLASSES[tone],
        className
      )}
    >
      {renderGlyph()}
    </View>
  );
}
