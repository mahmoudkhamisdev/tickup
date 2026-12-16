import React from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { useTaskStore } from '../../store/useTaskStore';
import { useUserStore } from '../../store/useUserStore';
import type { TaskFilterPriority } from '../../types';
import { cn } from '../../utils/cn';
import { triggerLightHaptic } from '../../utils/haptics';

const PRIORITY_FILTERS: Array<{ value: TaskFilterPriority; label: string }> = [
  { value: 'all', label: 'All Quests' },
  { value: 'high', label: 'High Priority' },
  { value: 'normal', label: 'Normal' },
  { value: 'low', label: 'Low' },
];

export interface CategoryFilterProps {
  className?: string;
}

export function CategoryFilter({ className }: CategoryFilterProps) {
  const filterPriority = useTaskStore((s) => s.filterPriority);
  const setFilterPriority = useTaskStore((s) => s.setFilterPriority);
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
      className={className}
    >
      {PRIORITY_FILTERS.map((item) => {
        const active = filterPriority === item.value;
        return (
          <Pressable
            key={item.value}
            onPress={() => {
              triggerLightHaptic(hapticsEnabled);
              setFilterPriority(item.value);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            className={cn(
              'rounded-pill px-3.5 py-1.5 border',
              active
                ? 'bg-primary border-primary-bevel'
                : 'bg-surface/85 border-border/70'
            )}
          >
            <Text
              className={cn(
                'font-heading text-xs',
                active ? 'text-primary-foreground' : 'text-foreground-secondary'
              )}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
