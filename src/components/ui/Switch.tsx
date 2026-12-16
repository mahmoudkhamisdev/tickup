import React, { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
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
  const offset = useSharedValue(checked ? 20 : 0);

  useEffect(() => {
    offset.value = withSpring(checked ? 20 : 0, {
      damping: 16,
      stiffness: 260,
    });
  }, [checked, offset]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }));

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
          ? 'bg-secondary border-secondary'
          : 'bg-surface-muted border-border',
        disabled && 'opacity-50',
        className
      )}
    >
      <Animated.View
        style={thumbStyle}
        className="h-5 w-5 rounded-pill bg-surface shadow-sm"
      />
    </Pressable>
  );
}
