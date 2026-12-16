import React from 'react';
import { View } from 'react-native';

/**
 * Ensures every theme-scoped CSS variable read dynamically via `useCSSVariable`
 * (for SVGs, LinearGradients, BottomSheets, and confetti) is included in
 * Uniwind's compiled runtime stylesheet across both Light and Dark themes.
 */
export function ThemeTokenRegistry() {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      className="absolute h-0 w-0 overflow-hidden opacity-0"
    >
      <View className="bg-home-gradient-start border-home-gradient-mid" />
      <View className="bg-home-gradient-end border-background" />
      <View className="bg-create-bg border-canvas-subtle" />
      <View className="bg-celebration-bg border-celebration-ray" />
      <View className="bg-drawer-bg border-backdrop" />
      <View className="bg-surface border-border" />
      <View className="bg-surface-elevated border-border-subtle" />
      <View className="bg-surface-muted border-border-strong" />
      <View className="bg-surface-pressed border-shadow" />
      <View className="bg-primary border-primary-bevel" />
      <View className="bg-primary-bright border-primary-highlight" />
      <View className="bg-primary-foreground border-primary-disabled" />
      <View className="bg-primary-disabled-foreground border-secondary" />
      <View className="bg-secondary-soft border-accent" />
      <View className="bg-accent-bevel border-accent-soft" />
      <View className="bg-xp border-xp-ring" />
      <View className="bg-xp-track border-xp-fill" />
      <View className="bg-xp-text border-foreground" />
      <View className="bg-foreground-secondary border-muted" />
      <View className="bg-on-hero border-on-dark" />
      <View className="bg-priority-high-bg border-priority-high-text" />
      <View className="bg-priority-normal-bg border-priority-normal-text" />
      <View className="bg-priority-low-bg border-priority-low-text" />
      <View className="bg-success border-success-soft" />
      <View className="bg-danger border-danger-soft" />
      <View className="bg-info border-info-soft" />
      <View className="bg-info-border border-ring-empty" />
      <View className="bg-tile-sky border-tile-sky-icon" />
      <View className="bg-tile-lavender border-tile-lavender-icon" />
      <View className="bg-tile-mint border-tile-mint-icon" />
      <View className="bg-tile-peach border-tile-peach-icon" />
      <View className="bg-tile-rose border-tile-rose-icon" />
      <View className="bg-tile-coral border-speech-bubble" />
      <View className="bg-check-idle-bg border-check-idle-border" />
      <View className="bg-check-idle-icon border-confetti-1" />
      <View className="bg-confetti-2 border-confetti-3" />
      <View className="bg-confetti-4 border-confetti-5" />
    </View>
  );
}
