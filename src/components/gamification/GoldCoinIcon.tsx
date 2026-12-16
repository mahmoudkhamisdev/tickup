import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

export interface GoldCoinIconProps {
  size?: number;
}

export function GoldCoinIcon({ size = 18 }: GoldCoinIconProps) {
  const [xpColor, xpRing, primaryBright, onDark] = useCSSVariable([
    '--color-xp',
    '--color-xp-ring',
    '--color-primary-bright',
    '--color-on-dark',
  ]);

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx="16" cy="17" r="13" fill={String(xpRing ?? '')} />
      <Circle cx="16" cy="15.5" r="13" fill={String(xpColor ?? '')} />
      <Circle
        cx="16"
        cy="15.5"
        r="9.8"
        fill={String(primaryBright ?? '')}
        stroke={String(xpRing ?? '')}
        strokeWidth="1.4"
      />
      <Path
        d="M16 10.2L17.45 13.3L20.8 13.75L18.35 16.05L18.95 19.35L16 17.75L13.05 19.35L13.65 16.05L11.2 13.75L14.55 13.3L16 10.2Z"
        fill={String(xpColor ?? '')}
      />
      <Path
        d="M10.5 9.2C11.8 8 13.8 7.3 15.8 7.3"
        stroke={String(onDark ?? '')}
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity={0.75}
      />
    </Svg>
  );
}
