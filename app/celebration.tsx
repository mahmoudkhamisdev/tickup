import { router } from 'expo-router';
import React from 'react';
import { CelebrationOverlay } from '../src/components/gamification/CelebrationOverlay';
import { useTaskStore } from '../src/store/useTaskStore';

export default function CelebrationScreen() {
  const activeCelebration = useTaskStore((s) => s.activeCelebration);
  const clearCelebration = useTaskStore((s) => s.clearCelebration);

  const payload = activeCelebration ?? {
    taskTitle: 'Drink at least 2 liters of water',
    xpEarned: 210,
    leveledUp: false,
    streakCount: 6,
  };

  const handleDone = () => {
    clearCelebration();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(drawer)/(tabs)');
    }
  };

  return <CelebrationOverlay payload={payload} onDone={handleDone} />;
}
