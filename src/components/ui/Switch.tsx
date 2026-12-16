import React from 'react';
import { Pressable, View } from 'react-native';
import { useUserStore } from '../../store/useUserStore';
import { cn } from '../../utils/cn';
import { triggerLightHaptic } from '../../utils/haptics';

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  disabled = false,
  className,
}: SwitchProps) {
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() => {
        triggerLightHaptic(hapticsEnabled);
        onCheckedChange(!checked);
      }}
      className={cn(
        'h-7 w-12 justify-center rounded-pill p-1 border',
        checked
          ? 'bg-secondary border-secondary items-end'
          : 'bg-surface-muted border-border items-start',
        disabled && 'opacity-50',
        className
      )}
    >
      <View className="h-5 w-5 rounded-pill bg-surface shadow-sm" />
    </Pressable>
  );
}
