import { useChat } from '@ai-sdk/react';
import { lastAssistantMessageIsCompleteWithApprovalResponses } from 'ai';
import {
  CheckCircle2,
  Send,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react-native';
import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import {
  buildMascotCoachChat,
  type MascotCoachMessage,
} from '../../data/mascotCoachChat';
import { useTaskStore } from '../../store/useTaskStore';
import { useUserStore } from '../../store/useUserStore';
import { cn } from '../../utils/cn';
import { triggerLightHaptic, triggerSuccessHaptic } from '../../utils/haptics';
import { Avatar, AvatarImage } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '../ui/Drawer';

const MASCOT_AVATAR = require('../../../assets/images/mascot-avatar.jpg');

/**
 * Interactive Mochi AI Productivity Coach powered by:
 * - `@shadcn/helpers/ai-sdk` (`createChat`, `chat.get`, `chat.next`, `chat.transport`)
 * - `@ai-sdk/react` (`useChat`, `sendMessage`, `addToolApprovalResponse`)
 * - `ai` (`lastAssistantMessageIsCompleteWithApprovalResponses`)
 * - Composable shadcn-patterned `Drawer`
 */
export function MascotCoachDrawer() {
  const open = useUserStore((s) => s.coachDrawerOpen);
  const setOpen = useUserStore((s) => s.setCoachDrawerOpen);
  const mascotName = useUserStore((s) => s.profile.mascotName);
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);
  const addTask = useTaskStore((s) => s.addTask);
  const tasks = useTaskStore((s) => s.tasks);

  const [draft, setDraft] = useState('');
  const addedToolIds = useRef<Set<string>>(new Set());
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [primaryFg, mutedColor, successColor, dangerColor, accentColor] =
    useCSSVariable([
      '--color-primary-foreground',
      '--color-muted',
      '--color-success',
      '--color-danger',
      '--color-accent',
    ]);

  const { chat, initialMessages, transport } = useMemo(() => {
    const c = buildMascotCoachChat();
    return {
      chat: c,
      initialMessages: c.get(0),
      transport: c.transport({
        delayMs: 28,
        fallback: ({ writer, messages }) => {
          const completed = tasks.filter((t) => t.completed).length;
          const remaining = Math.max(0, tasks.length - completed);
          writer.reasoning(
            'Reviewing live task count from your TickUp board so I can give an encouraging, actionable tip.'
          );
          writer.text(
            `Woof! Right now you have ${completed} completed quests and ${remaining} ready to tackle (${messages.length} messages in our chat). Pick the smallest task first or hit "Start Focused" to lock in a +210 coin win!`
          );
        },
      }),
    };
  }, [tasks]);

  const {
    messages,
    sendMessage,
    addToolApprovalResponse,
    status,
  } = useChat<MascotCoachMessage>({
    messages: initialMessages,
    transport,
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
  });

  const nextPredefined = chat.next(messages);
  const isBusy = status === 'submitted' || status === 'streaming';

  const handleSendPredefined = () => {
    if (!nextPredefined || isBusy) return;
    triggerLightHaptic(hapticsEnabled);
    void sendMessage(nextPredefined);
  };

  const handleSendCustom = () => {
    const trimmed = draft.trim();
    if (!trimmed || isBusy) return;
    triggerLightHaptic(hapticsEnabled);
    setDraft('');
    void sendMessage({ text: trimmed });
  };

  const handleApproval = (
    approvalId: string,
    toolCallId: string,
    approved: boolean,
    input?: {
      title: string;
      priority: 'high' | 'normal' | 'low';
      xpReward: number;
      timeSlot: 'Anytime' | 'Morning' | 'Afternoon' | 'Evening';
    }
  ) => {
    if (approved && input && !addedToolIds.current.has(toolCallId)) {
      addedToolIds.current.add(toolCallId);
      triggerSuccessHaptic(hapticsEnabled);
      addTask({
        title: input.title,
        priority: input.priority,
        xpReward: input.xpReward,
        timeSlot: input.timeSlot,
        icon: 'flower',
        iconTone: 'accent',
        category: 'wellness',
        startDate: '24 May, 2025',
        endDate: '24 May, 2025',
        repeat: 'daily',
      });
    } else {
      triggerLightHaptic(hapticsEnabled);
    }

    void addToolApprovalResponse({
      id: approvalId,
      approved,
    });
  };

  const nextPromptText = nextPredefined?.parts.find(
    (p): p is { type: 'text'; text: string } => p.type === 'text'
  )?.text;

  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      snapPoints={['78%', '92%']}
      showSwipeHandle
    >
      <DrawerContent scrollable={false} className="flex-1">
        <DrawerHeader className="flex-row items-center gap-3 border-b border-border-subtle pb-3">
          <Avatar size="md" shape="rounded">
            <AvatarImage source={MASCOT_AVATAR} />
          </Avatar>
          <View className="flex-1">
            <View className="flex-row items-center gap-2">
              <DrawerTitle>{mascotName} AI Coach</DrawerTitle>
              <Badge variant="low">AI SDK</Badge>
            </View>
            <DrawerDescription>
              Offline streaming coach powered by @shadcn/helpers/ai-sdk
            </DrawerDescription>
          </View>
        </DrawerHeader>

        <ScrollView
          ref={scrollViewRef}
          onContentSizeChange={() =>
            scrollViewRef.current?.scrollToEnd({ animated: false })
          }
          className="flex-1 px-4 py-3"
          contentContainerStyle={{ gap: 12, paddingBottom: 12 }}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 ? (
            <View className="rounded-xl bg-canvas-subtle border border-border p-4 gap-2.5">
              <View className="flex-row items-center gap-2">
                <Sparkles size={16} color={String(accentColor ?? '')} />
                <Text className="font-display text-sm text-foreground">
                  Ready to plan today’s quests?
                </Text>
              </View>
              <Text className="font-body text-sm text-foreground-secondary leading-relaxed">
                Tap a suggested prompt below to watch {mascotName} stream
                reasoning, scan your daily progress, and propose a bonus quest
                with live approval!
              </Text>
            </View>
          ) : null}

          {messages.map((message) => {
            const isUser = message.role === 'user';
            return (
              <View
                key={message.id}
                className={cn(
                  'max-w-[92%] gap-2',
                  isUser ? 'self-end items-end' : 'self-start items-start'
                )}
              >
                {message.parts.map((part, index) => {
                  const key = `${message.id}-${index}`;

                  if (part.type === 'reasoning') {
                    return (
                      <View
                        key={key}
                        className="rounded-lg bg-surface-muted border border-border px-3 py-2 w-full"
                      >
                        <Text className="font-heading text-2xs text-muted uppercase tracking-wider mb-0.5">
                          Thinking
                        </Text>
                        <Text className="font-body text-xs text-foreground-secondary">
                          {part.text}
                        </Text>
                      </View>
                    );
                  }

                  if (part.type === 'text') {
                    return (
                      <View
                        key={key}
                        className={cn(
                          'rounded-xl px-4 py-3 border',
                          isUser
                            ? 'bg-primary border-primary-bevel/60'
                            : 'bg-surface border-border'
                        )}
                      >
                        <Text
                          className={cn(
                            'font-body-semibold text-sm leading-relaxed',
                            isUser
                              ? 'text-primary-foreground'
                              : 'text-foreground'
                          )}
                        >
                          {part.text}
                        </Text>
                      </View>
                    );
                  }

                  if (part.type === 'tool-analyzeDailyProgress') {
                    const done = part.state === 'output-available';
                    return (
                      <View
                        key={key}
                        className="w-full rounded-lg bg-info-soft/70 border border-info-border px-3.5 py-2.5 gap-1"
                      >
                        <View className="flex-row items-center gap-1.5">
                          <Wrench size={13} color={String(primaryFg ?? '')} />
                          <Text className="font-display text-xs text-foreground">
                            {done
                              ? 'Daily Progress Analyzed'
                              : 'Scanning today’s quests…'}
                          </Text>
                        </View>
                        {done && part.output ? (
                          <Text className="font-body text-xs text-foreground-secondary">
                            {part.output.completedToday} done ·{' '}
                            {part.output.remainingToday} remaining · up to +
                            {part.output.potentialCoins} coins
                          </Text>
                        ) : null}
                      </View>
                    );
                  }

                  if (part.type === 'tool-createBonusQuest') {
                    const needsDecision = part.state === 'approval-requested';
                    const isApproved = part.state === 'output-available';
                    const isDenied = part.state === 'output-denied';

                    return (
                      <View
                        key={key}
                        className="w-full rounded-xl bg-create-bg border border-border-strong/60 p-3.5 gap-2.5"
                      >
                        <View className="flex-row items-center justify-between">
                          <Badge variant="xp">
                            +{part.input?.xpReward ?? 210} Coins
                          </Badge>
                          <Badge variant="normal">Human-in-the-Loop</Badge>
                        </View>
                        <Text className="font-display text-sm text-foreground">
                          {part.input?.title ?? 'Bonus Quest'}
                        </Text>
                        <Text className="font-body text-xs text-foreground-secondary">
                          Time: {part.input?.timeSlot ?? 'Afternoon'} · Priority:{' '}
                          {part.input?.priority ?? 'normal'}
                        </Text>

                        {needsDecision && part.approval ? (
                          <View className="flex-row gap-2 pt-1">
                            <Button
                              size="sm"
                              className="flex-1"
                              onPress={() =>
                                handleApproval(
                                  part.approval.id,
                                  part.toolCallId,
                                  true,
                                  part.input
                                )
                              }
                            >
                              Approve & Add
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onPress={() =>
                                handleApproval(
                                  part.approval.id,
                                  part.toolCallId,
                                  false
                                )
                              }
                            >
                              Decline
                            </Button>
                          </View>
                        ) : null}

                        {isApproved ? (
                          <View className="flex-row items-center gap-1.5">
                            <CheckCircle2
                              size={15}
                              color={String(successColor ?? '')}
                            />
                            <Text className="font-heading text-xs text-success">
                              Approved & added to your Today board!
                            </Text>
                          </View>
                        ) : null}

                        {isDenied ? (
                          <View className="flex-row items-center gap-1.5">
                            <XCircle
                              size={15}
                              color={String(dangerColor ?? '')}
                            />
                            <Text className="font-heading text-xs text-danger">
                              Skipped for now
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    );
                  }

                  return null;
                })}
              </View>
            );
          })}
        </ScrollView>

        <DrawerFooter className="border-t border-border-subtle pt-3">
          {nextPromptText ? (
            <Pressable
              disabled={isBusy}
              onPress={handleSendPredefined}
              className={cn(
                'flex-row items-center justify-between rounded-lg bg-secondary-soft px-3.5 py-2.5 border border-secondary/40',
                isBusy && 'opacity-50'
              )}
            >
              <View className="flex-1 pr-2">
                <Text className="font-heading text-2xs text-foreground-secondary uppercase">
                  Suggested Next Prompt
                </Text>
                <Text
                  numberOfLines={2}
                  className="font-display text-xs text-foreground mt-0.5 leading-snug"
                >
                  {nextPromptText}
                </Text>
              </View>
              <Sparkles size={16} color={String(accentColor ?? '')} />
            </Pressable>
          ) : null}

          <View className="flex-row items-center gap-2">
            <TextInput
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={handleSendCustom}
              placeholder={`Ask ${mascotName} anything…`}
              placeholderTextColor={String(mutedColor ?? '')}
              returnKeyType="send"
              className="flex-1 h-11 rounded-md bg-surface px-3.5 font-body-semibold text-sm text-foreground border border-border"
            />
            <Button
              size="icon"
              disabled={isBusy || !draft.trim()}
              onPress={handleSendCustom}
            >
              <Send size={17} color={String(primaryFg ?? '')} strokeWidth={2.4} />
            </Button>
          </View>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
