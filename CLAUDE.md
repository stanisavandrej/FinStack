# FinStack — Project Context for Claude

This file is read automatically by Claude Code on any machine. Keep it up to date.

## What This App Is
React Native / Expo financial education app for French-speaking young adults (18-30).
Target: App Store launch. Real product, not a prototype.

## Tech Stack
- React Native 0.81.5 + Expo 54
- React Navigation (Stack + Bottom Tabs)
- Zustand + AsyncStorage for state persistence
- expo-haptics, expo-linear-gradient, react-native-svg, react-native-reanimated

## Key Files
- `App.js` — Root navigator: Onboarding → Main (BottomTabs) → CoursesStack
- `src/theme/tokens.js` — Design system: C (colors), F (fonts), R (radius), S (spacing)
- `src/components/shared.js` — Shared UI: PillButton, ProgressBar, Card, IconBox, SVG icons
- `src/store/userStore.js` — Zustand store: xp, streak, completedLessons, completedCourses, badges
- `src/data/courses.js` — AUTO-GENERATED. Do not edit. Run converter to regenerate.
- `src/data/levels.js` — Level architecture: LEVELS[], getCourseById, getLessonById, isUnlocked logic

## Navigation Structure
```
Stack: Onboarding → Main
  Main: BottomTabs (Accueil, Cours, Objectifs, Profil)
    Cours tab = nested Stack:
      CoursesScreen → CourseDetailScreen → LessonScreen → QuizScreen → QuizResultScreen
```

## Screens
- `OnboardingScreen` — Intro, navigates to 'Main'
- `HomeScreen` — Real XP/streak from store, active courses, milestone modal, app tutorial
- `CoursesScreen` — Level tabs (Débutant/Intermédiaire/Avancé), course cards with lock state
- `CourseDetailScreen` — Lesson list, locked/unlocked per lesson, XP badges
- `LessonScreen` — Tinder-style swipeable cards (PanResponder + Animated.ValueXY), haptics
- `QuizScreen` — Multiple choice, teal=correct/red=wrong, explanation after each answer
- `QuizResultScreen` — Score ring, XP breakdown, CelebrationModal on arrival
- `ProfileScreen` — Avatar, XP level bar, stats, badges grid, per-course progress, reset
- `GoalsScreen` — Placeholder "coming soon"
- `RewardModal` — Shown on HomeScreen when first course completed

## Content Architecture (3 Levels)
- **Débutant** 🌱 — 15 courses, fully populated with real content
- **Intermédiaire** 📈 — Empty, future content
- **Avancé** 🎯 — Empty, future content

### 15 Beginner Courses (real content, French)
Source: `All courses/courses.js` — converted via `node tools/convert-courses.js`

| Group | IDs | Theme | Color |
|---|---|---|---|
| Économie de base | c1-1, c1-2, c1-3, c1-4 | Money, prices, salary, budget | 💰 #F7A325 |
| Banque & Paiements | c2-1 … c2-6 | Banks, accounts, payments, fees, overdraft | 🏦 #6C5CE7 |
| Épargne | c3-1 … c3-5 | Emergency fund, Livret A, LEP, compound interest | 💎 #00B4A6 |

Prerequisite chain: c2-2←c2-1, c2-3←c2-2, c2-4←c2-1, c2-5←c2-2, c2-6←c2-2,
c3-2←c3-1, c3-3←c3-2, c3-4←c3-1, c3-5←c3-2

Each course = 1 lesson with 8–10 reading cards + 5–6 quiz questions.

## XP & Gamification
- +50 XP per lesson completed (`completeLesson`)
- +20 XP per correct quiz answer (`awardQuizXp`)
- +200 XP bonus per course completed (`_checkCourseCompletion`)
- XP Levels: Débutant(0) → Apprenti(200) → Étudiant(500) → Initié(1000) → Expert(2000) → Maître(3500)
- `userStore.isUnlocked(courseId)` — true if all prerequisites are in `completedCourses`

## Converter Tool
To update course content:
1. Edit `All courses/courses.js` (the source of truth)
2. Run: `node tools/convert-courses.js`
3. This regenerates `src/data/courses.js` — do not edit that file directly

## User / Developer Preferences
- **Language**: French throughout — all UI labels, content, and messages
- **Style**: Check in at key decisions before coding. Real product mindset.
- **Backend**: Local-only now (AsyncStorage), designed to accept a backend API later
- **Lesson format**: Swipeable cards (one concept per card, Tinder-style)
- **No over-engineering**: Keep solutions simple and focused

## Known Patterns & Gotchas
- **Stale closure fix**: PanResponder is created once with `useRef`. Always mirror state with `useRef` (e.g. `indexRef`) and update both in `updateIndex(n)`. Never read raw state inside PanResponder callbacks.
- **Animated.ValueXY**: Must use `useNativeDriver: false` — required for ValueXY + Animated.event.
- **Multi-root JSX**: Wrap in `<>...</>` fragment when returning SafeAreaView + Modal sibling.
- **Lazy imports in store**: `userStore.js` uses `require('../data/courses')` inside actions (not top-level import) to avoid circular dependency.
