import { createChat } from '@shadcn/helpers/ai-sdk';
import type { UIMessage } from 'ai';

export type MascotCoachTools = {
  analyzeDailyProgress: {
    input: {
      focusArea: string;
    };
    output: {
      completedToday: number;
      remainingToday: number;
      recommendedTask: string;
      potentialCoins: number;
    };
  };
  createBonusQuest: {
    input: {
      title: string;
      priority: 'high' | 'normal' | 'low';
      xpReward: number;
      timeSlot: 'Anytime' | 'Morning' | 'Afternoon' | 'Evening';
    };
    output: {
      created: boolean;
      title: string;
      xpReward: number;
    };
  };
};

export type MascotCoachMessage = UIMessage<
  { coach: string },
  Record<string, never>,
  MascotCoachTools
>;

export function buildMascotCoachChat() {
  return createChat<MascotCoachMessage>({
    messageIdPrefix: 'mochi-msg',
    toolCallIdPrefix: 'mochi-tool',
  })
    .user('How am I doing on my tasks today, Mochi?', {
      metadata: { coach: 'Mochi' },
    })
    .assistant(({ writer }) => {
      writer.reasoning(
        'Checking today’s completed tasks, active priority pills, and remaining coin rewards so I can suggest the fastest win.'
      );
      writer
        .tool('analyzeDailyProgress', {
          title: 'Scanning today’s quests & streak',
          input: { focusArea: 'today' },
        })
        .sleep(650)
        .output({
          completedToday: 5,
          remainingToday: 3,
          recommendedTask: 'Drink at least 2 liters of water',
          potentialCoins: 630,
        });
      writer.text(
        'Woof! You are crushing it — 5 quests down and only 3 left for up to +630 coins! Start with "Drink at least 2 liters of water" since it is High Priority, then jump into a 25-minute Focus sprint.'
      );
    })
    .user('Can you suggest a quick bonus quest to boost my XP?', {
      metadata: { coach: 'Mochi' },
    })
    .assistant(({ writer }) => {
      writer.reasoning(
        'A light, joyful 10-minute micro-quest fits smoothly between reading and workspace cleanup without causing burnout.'
      );
      writer.text(
        'I crafted a sunny bonus quest for you! Approve below and I will add it right to your Today list:'
      );
      writer.tool('createBonusQuest', {
        title: 'Add bonus quest to Today',
        input: {
          title: 'Take a 10-minute sunlit stretch walk',
          priority: 'normal',
          xpReward: 210,
          timeSlot: 'Afternoon',
        },
        needsApproval: true,
        output: {
          created: true,
          title: 'Take a 10-minute sunlit stretch walk',
          xpReward: 210,
        },
      });
    })
    .assistant(({ writer, toolCall }) => {
      if (toolCall?.name === 'createBonusQuest' && toolCall.approved) {
        writer.text(
          'Yay!! "Take a 10-minute sunlit stretch walk" (+210 coins) is now live on your Today board. Let’s crush it together!'
        );
      } else {
        writer.text(
          'No worries at all! Keeping your list focused is smart too. Let’s knock out your current 3 tasks first!'
        );
      }
    })
    .user('Give me a 2-line pep talk before I start Focus mode!', {
      metadata: { coach: 'Mochi' },
    })
    .assistant(
      'One tiny tick at a time builds an unstoppable garden! Hit "Start Focused" and I will cheer you on every single minute.'
    );
}
