import { router } from 'expo-router';
import {
  Home,
  Plus,
  Timer,
  Trophy,
  UserRound,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { useUserStore } from '../../store/useUserStore';
import { cn } from '../../utils/cn';
import { triggerLightHaptic, triggerMediumHaptic } from '../../utils/haptics';

interface TabRouteItem {
  key: string;
  name: string;
  params?: object;
}

export interface CustomTabBarProps {
  state: {
    index: number;
    routes: TabRouteItem[];
  };
  navigateToTab?: (routeKey: string) => void;
  navigation?: {
    emit: (event: {
      type: 'tabPress';
      target: string;
      canPreventDefault: boolean;
    }) => { defaultPrevented: boolean };
    navigate: (name: string, params?: object) => void;
  };
}

interface TabVisualMeta {
  label: string;
  Icon: typeof Home;
}

const TAB_META: Record<string, TabVisualMeta> = {
  index: { label: 'Home', Icon: Home },
  focus: { label: 'Focus', Icon: Timer },
  stats: { label: 'Quests', Icon: Trophy },
  profile: { label: 'Profile', Icon: UserRound },
};

export function CustomTabBar({
  state,
  navigateToTab,
  navigation,
}: CustomTabBarProps) {
  const insets = useSafeAreaInsets();
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);
  const [primaryFg, xpText, mutedColor, shadowColor] = useCSSVariable([
    '--color-primary-foreground',
    '--color-xp-text',
    '--color-muted',
    '--color-shadow',
  ]);

  const leftRoutes = state.routes.slice(0, 2);
  const rightRoutes = state.routes.slice(2);

  const renderTab = (route: TabRouteItem, index: number) => {
    const isFocused = state.index === index;
    const meta = TAB_META[route.name] ?? { label: route.name, Icon: Home };
    const IconComp = meta.Icon;

    return (
      <Pressable
        key={route.key}
        onPress={() => {
          triggerLightHaptic(hapticsEnabled);
          if (navigateToTab) {
            if (!isFocused) {
              navigateToTab(route.key);
            }
            return;
          }
          if (navigation) {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          }
        }}
        accessibilityRole="tab"
        accessibilityState={{ selected: isFocused }}
        accessibilityLabel={meta.label}
        className={cn(
          'flex-1 items-center justify-center py-2 rounded-lg gap-0.5',
          isFocused && 'bg-primary-highlight'
        )}
      >
        <IconComp
          size={20}
          color={String(isFocused ? xpText : mutedColor)}
          strokeWidth={isFocused ? 2.6 : 2}
        />
        <Text
          className={cn(
            'text-2xs',
            isFocused
              ? 'font-display text-xp-text'
              : 'font-body-semibold text-muted'
          )}
        >
          {meta.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      style={{
        paddingBottom: Math.max(insets.bottom, 10),
      }}
      className="bg-surface-elevated border-t border-border/80 px-3 pt-2"
    >
      <View
        style={{
          shadowColor: String(shadowColor ?? 'black'),
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
        }}
        className="flex-row items-center justify-between gap-1"
      >
        {leftRoutes.map((route, i) => renderTab(route, i))}

        {/* Center Tactile Golden "+" Button -> Opens 1:1 Dribbble Create Task Screen */}
        <Pressable
          onPress={() => {
            triggerMediumHaptic(hapticsEnabled);
            router.push('/create-task');
          }}
          accessibilityRole="button"
          accessibilityLabel="Create new task"
          className="mx-1.5 -mt-5 h-14 w-14 items-center justify-center rounded-xl bg-primary border-b-[4px] border-primary-bevel shadow-md active:scale-95"
        >
          <Plus size={26} color={String(primaryFg ?? '')} strokeWidth={3} />
        </Pressable>

        {rightRoutes.map((route, i) => renderTab(route, i + 2))}
      </View>
    </View>
  );
}
