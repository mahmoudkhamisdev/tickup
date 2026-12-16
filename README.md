# TickUp – Gamified Productivity Mobile App

A pixel-accurate, interactive React Native (Expo) + Uniwind mobile app inspired by the [TickUp – Gamified Productivity Mobile App](https://dribbble.com/shots/27511093-TickUp-Gamified-Productivity-Mobile-App) concept by Orenji Studio.

## Highlights

- **Single-File Design System (`global.css`)**: Tailwind CSS v4 + Uniwind CSS variables (`@theme`, `@variant light`, `@variant dark`) with full Daylight & Moonlight theme switching via `Uniwind.setTheme()` and dynamic token consumption via `useCSSVariable()`.
- **1:1 Showcase Screens + Expansion**:
  - **Home Dashboard**: 3D mascot cottage garden (with Light/Dark crossfade), overlapping progress summary card, interactive 7-day weekly streak calendar with SVG progress ring, priority filters, Dribbble task cards, and tactile golden CTA.
  - **Celebration Modal**: Rotating SVG radial sunburst, animated jumping 3D mascot, Reanimated confetti burst, `+210` gold coin badge, and live XP/level updates.
  - **Create Task Screen**: Butter-lemon canvas, orange daisy icon picker, React Hook Form + Zod validated inputs, and composable shadcn-style Drawers.
  - **Mochi AI Coach Drawer**: Offline streaming coach powered by `@shadcn/helpers/ai-sdk`, `ai`, and `@ai-sdk/react` with reasoning blocks, tool call progress, and Human-in-the-Loop quest approval wired to Zustand.
  - **Sidebar Drawer, Focus Mode, Quests & Badges, Profile, Notifications & Settings**: Full navigation via Expo Router `(drawer)/(tabs)` + Stack modals.

## Tech Stack

- **Framework**: Expo (SDK 58) · React Native · TypeScript · Expo Router
- **Styling**: Uniwind · Tailwind CSS v4 · `clsx` · `tailwind-merge`
- **State**: Zustand
- **Forms & Validation**: React Hook Form · Zod · `@hookform/resolvers`
- **Animations & UI**: React Native Reanimated · Gesture Handler · `@gorhom/bottom-sheet` · `react-native-svg` · `lucide-react-native` · Expo Haptics
- **AI Coach Helper**: `@shadcn/helpers/ai-sdk` · `ai` · `@ai-sdk/react`

## Getting Started

```bash
npm install
npx expo start
```

Run TypeScript check:

```bash
npx tsc --noEmit
```
