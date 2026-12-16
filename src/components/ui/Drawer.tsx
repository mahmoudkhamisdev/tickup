import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
  type TextProps,
  type ViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '../../utils/cn';

/**
 * Composable Bottom Sheet Drawer following shadcn/ui Drawer architecture:
 *   Drawer
 *   ├── DrawerTrigger
 *   └── DrawerContent
 *       ├── DrawerSwipeHandle
 *       ├── DrawerHeader
 *       │   ├── DrawerTitle
 *       │   └── DrawerDescription
 *       └── DrawerFooter
 *           └── DrawerClose
 *
 * Uses React Native Modal with explicit numeric heights from useWindowDimensions
 * so sheets always render reliably across iOS, Android, Expo Go, and Web with
 * zero animations.
 */

interface DrawerContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  snapPoints: Array<string | number>;
  showSwipeHandle: boolean;
  dismissible: boolean;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

function useDrawerContext() {
  const ctx = useContext(DrawerContext);
  if (!ctx) {
    throw new Error('Drawer components must be rendered inside <Drawer>.');
  }
  return ctx;
}

function resolveSnapHeight(
  snapPoint: string | number | undefined,
  windowHeight: number
): number {
  if (typeof snapPoint === 'number') {
    return snapPoint <= 1
      ? Math.round(windowHeight * snapPoint)
      : Math.round(snapPoint);
  }
  if (typeof snapPoint === 'string' && snapPoint.trim().endsWith('%')) {
    const pct = parseFloat(snapPoint);
    if (!Number.isNaN(pct)) {
      return Math.round(windowHeight * (pct / 100));
    }
  }
  return Math.round(windowHeight * 0.75);
}

export interface DrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  snapPoints?: Array<string | number>;
  showSwipeHandle?: boolean;
  dismissible?: boolean;
  children: React.ReactNode;
}

export function Drawer({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  snapPoints = ['72%'],
  showSwipeHandle = true,
  dismissible = true,
  children,
}: DrawerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  const value = useMemo(
    () => ({ open, setOpen, snapPoints, showSwipeHandle, dismissible }),
    [open, setOpen, snapPoints, showSwipeHandle, dismissible]
  );

  return (
    <DrawerContext.Provider value={value}>{children}</DrawerContext.Provider>
  );
}

export function DrawerTrigger({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { setOpen } = useDrawerContext();
  return (
    <Pressable
      onPress={() => setOpen(true)}
      className={className}
      accessibilityRole="button"
    >
      {children}
    </Pressable>
  );
}

export function DrawerClose({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { setOpen } = useDrawerContext();
  return (
    <Pressable
      onPress={() => setOpen(false)}
      className={className}
      accessibilityRole="button"
    >
      {children}
    </Pressable>
  );
}

export function DrawerSwipeHandle({ className }: { className?: string }) {
  return (
    <View className={cn('items-center pt-2.5 pb-1.5', className)}>
      <View className="h-1.5 w-12 rounded-pill bg-border-strong/40" />
    </View>
  );
}

export interface DrawerContentProps {
  children: React.ReactNode;
  scrollable?: boolean;
  className?: string;
}

export function DrawerContent({
  children,
  scrollable = true,
  className,
}: DrawerContentProps) {
  const { open, setOpen, snapPoints, showSwipeHandle, dismissible } =
    useDrawerContext();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  if (!open) return null;

  const targetHeight = Math.min(
    Math.round(windowHeight * 0.9),
    Math.max(280, resolveSnapHeight(snapPoints[0], windowHeight))
  );

  return (
    <Modal
      visible={open}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={() => {
        if (dismissible) setOpen(false);
      }}
    >
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close bottom sheet"
          className="absolute inset-0 bg-backdrop"
          onPress={() => {
            if (dismissible) setOpen(false);
          }}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="w-full max-w-[480px] self-center"
        >
          <View
            style={{
              height: scrollable ? undefined : targetHeight,
              maxHeight: Math.round(windowHeight * 0.88),
              paddingBottom: Math.max(insets.bottom, 16),
            }}
            className={cn(
              'w-full rounded-t-sheet bg-surface-elevated border-t border-x border-border overflow-hidden',
              className
            )}
          >
            {showSwipeHandle ? <DrawerSwipeHandle /> : null}

            {scrollable ? (
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 12 }}
              >
                {children}
              </ScrollView>
            ) : (
              <View className="flex-1">{children}</View>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export function DrawerHeader({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return (
    <View
      {...props}
      className={cn('px-5 pt-2 pb-3 gap-1', className)}
    />
  );
}

export function DrawerTitle({
  className,
  ...props
}: TextProps & { className?: string }) {
  return (
    <Text
      {...props}
      className={cn('font-display text-lg text-foreground', className)}
    />
  );
}

export function DrawerDescription({
  className,
  ...props
}: TextProps & { className?: string }) {
  return (
    <Text
      {...props}
      className={cn('font-body text-sm text-foreground-secondary', className)}
    />
  );
}

export function DrawerFooter({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return (
    <View
      {...props}
      className={cn('px-5 pt-3 pb-2 gap-2.5', className)}
    />
  );
}
