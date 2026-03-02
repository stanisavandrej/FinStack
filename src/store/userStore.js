import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

// ─── Helpers ──────────────────────────────────────────────────
function todayStr() {
  return new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
}

const STORAGE_KEY = 'finstack_user_v1';

// ─── Store ────────────────────────────────────────────────────
export const useUserStore = create((set, get) => ({
  // ── State ──
  xp:               0,
  streak:           0,
  lastActiveDate:   null,
  completedLessons: [],  // lessonId strings
  completedCourses: [],  // courseId strings
  badges:           [],  // badgeId strings
  userName:         'Alex',
  tutorialSeen:     false,
  hydrated:         false,

  // ── Load from AsyncStorage on app start ──
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        set({ ...saved, hydrated: true });
      } else {
        set({ hydrated: true });
      }
    } catch {
      set({ hydrated: true });
    }
  },

  // ── Save to AsyncStorage ──
  _persist: async () => {
    const { hydrated, ...state } = get();
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  },

  // ── Set user name ──
  setUserName: (name) => {
    set({ userName: name });
    get()._persist();
  },

  // ── Check and update streak on app open ──
  checkStreak: () => {
    const { lastActiveDate, streak } = get();
    const today = todayStr();
    if (lastActiveDate === today) return; // already updated today

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const newStreak = lastActiveDate === yesterdayStr ? streak + 1 : 1;
    set({ streak: newStreak, lastActiveDate: today });
    get()._persist();
  },

  // ── Complete a lesson: award XP, record ──
  completeLesson: (lessonId, courseId) => {
    const { completedLessons, xp } = get();
    if (completedLessons.includes(lessonId)) return 0; // already done

    const earned = 50;
    set({ completedLessons: [...completedLessons, lessonId], xp: xp + earned });
    get()._persist();

    // Check if full course is now complete
    get()._checkCourseCompletion(courseId);
    return earned;
  },

  // ── Award XP for correct quiz answer ──
  awardQuizXp: (points = 20) => {
    set((s) => ({ xp: s.xp + points }));
    get()._persist();
  },

  // ── Check if all lessons in a course are done ──
  _checkCourseCompletion: (courseId) => {
    // Imported lazily to avoid circular dependency
    const { COURSES } = require('../data/courses');
    const course = COURSES.find((c) => c.id === courseId);
    if (!course) return;

    const { completedLessons, completedCourses, xp, badges } = get();
    const allLessonIds = course.lessons.map((l) => l.id);
    const allDone = allLessonIds.every((id) => completedLessons.includes(id));

    if (allDone && !completedCourses.includes(courseId)) {
      const bonus = 200;
      set({
        completedCourses: [...completedCourses, courseId],
        badges:           [...badges, courseId],
        xp:               xp + bonus,
      });
      get()._persist();
      return bonus;
    }
    return 0;
  },

  // ── Check if a course is unlocked (all prerequisites completed) ──
  isUnlocked: (courseId) => {
    const { LEVELS } = require('../data/levels');
    const course = LEVELS.flatMap((l) => l.courses).find((c) => c.id === courseId);
    if (!course) return false;
    if (!course.prerequisites?.length) return true;
    const { completedCourses } = get();
    return course.prerequisites.every((id) => completedCourses.includes(id));
  },

  // ── Get progress % for a course ──
  courseProgress: (courseId) => {
    const { COURSES } = require('../data/courses');
    const course = COURSES.find((c) => c.id === courseId);
    if (!course) return 0;

    const { completedLessons } = get();
    const total = course.lessons.length;
    const done  = course.lessons.filter((l) => completedLessons.includes(l.id)).length;
    return total === 0 ? 0 : Math.round((done / total) * 100);
  },

  // ── Mark tutorial as seen ──
  markTutorialSeen: () => {
    set({ tutorialSeen: true });
    get()._persist();
  },

  // ── Reset all data (dev/testing) ──
  reset: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    set({
      xp: 0, streak: 0, lastActiveDate: null,
      completedLessons: [], completedCourses: [], badges: [],
      userName: 'Alex', tutorialSeen: false, hydrated: true,
    });
  },
}));
