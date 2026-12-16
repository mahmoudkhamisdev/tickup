import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  type TextProps,
  type ViewProps,
} from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { cn } from '../../utils/cn';

/**
 * Composable Drawer following shadcn/ui Drawer architecture:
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
 * Backed by @gorhom/bottom-sheet (BottomSheetModal) on iOS/Android
 * and a Reanimated slide-up modal sheet on Web for universal reliability.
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
  snapPoints = ['68%', '90%'],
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
  const sheetRef = useRef<BottomSheetModal>(null);
  const insets = useSafeAreaInsets();
  const [surfaceElevated, borderColor, mutedColor] = useCSSVariable([
    '--color-surface-elevated',
    '--color-border',
    '--color-muted',
  ]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    if (open) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [open]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.48}
        pressBehavior={dismissible ? 'close' : 'none'}
      />
    ),
    [dismissible]
  );

  if (Platform.OS === 'web') {
    if (!open) return null;
    return (
      <Modal
        visible={open}
        transparent
        animationType="none"
        onRequestClose={() => {
          if (dismissible) setOpen(false);
        }}
      >
        <View className="flex-1 justify-end">
          <Animated.View
            entering={FadeIn.duration(180)}
            exiting={FadeOut.duration(150)}
            className="absolute inset-0 bg-backdrop"
          >
            <Pressable
              className="flex-1"
              onPress={() => {
                if (dismissible) setOpen(false);
              }}
            />
          </Animated.View>

          <KeyboardAvoidingView
            behavior="padding"
            className="w-full max-w-[460px] self-center"
          >
            <Animated.View
              entering={SlideInDown.springify().damping(22).stiffness(240)}
              exiting={SlideOutDown.duration(160)}
              className={cn(
                'max-h-[86vh] rounded-t-sheet bg-surface-elevated border-t border-x border-border overflow-hidden',
                className
              )}
              style={{ paddingBottom: Math.max(insets.bottom, 16) }}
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
                children
              )}
            </Animated.View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    );
  }

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
      enablePanDownToClose={dismissible}
      enableDismissOnClose
      onDismiss={() => setOpen(false)}
      backdropComponent={renderBackdrop}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      backgroundStyle={{
        backgroundColor: String(surfaceElevated ?? ''),
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        borderWidth: 1,
        borderColor: String(borderColor ?? ''),
      }}
      handleIndicatorStyle={{
        backgroundColor: showSwipeHandle
          ? String(mutedColor ?? '')
          : 'transparent',
        width: 44,
        height: 5,
      }}
    >
      {scrollable ? (
        <BottomSheetScrollView
          contentContainerStyle={{
            paddingBottom: Math.max(insets.bottom, 20),
          }}
          keyboardShouldPersistTaps="handled"
          className={cn('px-5', className)}
        >
          {children}
        </BottomSheetScrollView>
      ) : (
        <BottomSheetView
          style={{ paddingBottom: Math.max(insets.bottom, 20) }}
          className={cn('flex-1 px-5', className)}
        >
          {children}
        </BottomSheetView>
      )}
    </BottomSheetModal>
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
