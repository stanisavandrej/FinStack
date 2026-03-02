// ─── Level Architecture — French Financial Education ──────────
// Wraps flat course data with level grouping and prerequisite locking.
//
// Structure:
//   LEVELS[]
//     .id, .title, .subtitle, .icon, .color, .colorBg
//     .courses[]
//       .id, .levelId, .prerequisites[], ...lesson data
//
// A course is UNLOCKED when all its prerequisite courseIds appear
// in the user's completedCourses array.
//
// To add new courses: add them to the appropriate COURSES array below.
// To add prerequisites: set prerequisites: ['course-id-1', 'course-id-2']

import { COURSES } from './courses';

// ─── BEGINNER ─────────────────────────────────────────────────
// Courses already carry levelId + prerequisites from the converter.
// Grouped into 3 thematic sections (1.x, 2.x, 3.x) — all Beginner.
const BEGINNER_COURSES = COURSES;

// ─── INTERMEDIATE ─────────────────────────────────────────────
// Populate once beginner content is finalized.
const INTERMEDIATE_COURSES = [];

// ─── ADVANCED ─────────────────────────────────────────────────
// Populate after intermediate courses are defined.
const ADVANCED_COURSES = [];

// ─── Level definitions ────────────────────────────────────────
export const LEVELS = [
  {
    id: 'beginner',
    title: 'Débutant',
    subtitle: 'Argent · Banque · Épargne — les fondamentaux',
    icon: '🌱',
    color: '#2BA090',
    colorBg: '#D6F5EF',
    courses: BEGINNER_COURSES,
  },
  {
    id: 'intermediate',
    title: 'Intermédiaire',
    subtitle: 'Approfondissez vos connaissances financières',
    icon: '📈',
    color: '#417561',
    colorBg: '#D6EEE6',
    courses: INTERMEDIATE_COURSES,
  },
  {
    id: 'advanced',
    title: 'Avancé',
    subtitle: 'Maîtrisez les stratégies financières avancées',
    icon: '🎯',
    color: '#517979',
    colorBg: '#E0EEEE',
    courses: ADVANCED_COURSES,
  },
];

// ─── Helpers ──────────────────────────────────────────────────
export function getCourseById(courseId) {
  for (const level of LEVELS) {
    const found = level.courses.find((c) => c.id === courseId);
    if (found) return found;
  }
  return null;
}

export function getLessonById(courseId, lessonId) {
  const course = getCourseById(courseId);
  return course?.lessons.find((l) => l.id === lessonId) ?? null;
}

export function getLevelForCourse(courseId) {
  return LEVELS.find((lv) => lv.courses.some((c) => c.id === courseId)) ?? null;
}

// Get the display title of a course (used for prerequisite labels)
export function getCourseTitleById(courseId) {
  return getCourseById(courseId)?.title ?? courseId;
}
