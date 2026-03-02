/**
 * convert-courses.js
 * ─────────────────────────────────────────────────────────────────
 * Converts the Word-doc source file ("All courses/courses.js") into
 * the FinStack app data format (src/data/courses.js).
 *
 * Run from the FinStack root:
 *   node tools/convert-courses.js
 *
 * Safe to re-run any time the source file changes.
 */

const fs   = require('fs');
const path = require('path');
const vm   = require('vm');

// ── Paths ────────────────────────────────────────────────────────
const SOURCE = path.join(__dirname, '../All courses/courses.js');
const OUTPUT = path.join(__dirname, '../src/data/courses.js');

// ── Theme: colour + icon per thematic group ───────────────────────
// Group 1 = Économie de base  (gold)
// Group 2 = Banque             (purple)
// Group 3 = Épargne            (teal)
const GROUP_THEME = {
  '1': { color: '#D4900A', colorBg: '#FEF8DC', groupIcon: '💰',
         groupTitle: 'Économie de base',
         desc: 'Comprendre les mécanismes économiques qui régissent notre quotidien.' },
  '2': { color: '#417561', colorBg: '#D6EEE6', groupIcon: '🏦',
         groupTitle: 'Banque & Paiements',
         desc: 'Maîtriser le système bancaire français et les moyens de paiement.' },
  '3': { color: '#2BA090', colorBg: '#D6F5EF', groupIcon: '💎',
         groupTitle: 'Épargne',
         desc: 'Construire et faire fructifier son épargne en toute sécurité.' },
};

// ── Card emojis: one per card slot, per group ─────────────────────
// Index matches card position inside a lesson (0-based).
const GROUP_EMOJIS = {
  '1': ['🏛️','💰','🪙','📜','🥇','📅','🔄','💻','🇪🇺','✅'],
  '2': ['🏦','💼','💳','🔐','📱','💸','⚖️','📊','🌐','✅'],
  '3': ['🛡️','📊','💰','🔢','💡','📈','🎯','🏅','💎','✅'],
};
const FALLBACK_EMOJI = '📖';

// ── Helpers ───────────────────────────────────────────────────────
function numToId(num) {
  // "1.1" → "c1-1",  "2.3" → "c2-3"
  return 'c' + num.replace('.', '-');
}

function prereqToIds(prereq) {
  if (!prereq) return [];
  return [numToId(prereq)];
}

function cardEmoji(groupNum, cardIndex) {
  const list = GROUP_EMOJIS[groupNum] || GROUP_EMOJIS['1'];
  return list[cardIndex] ?? FALLBACK_EMOJI;
}

function buildBody(card) {
  const parts = [card.text.join('\n\n')];
  if (card.example) parts.push('📌 Exemple\n' + card.example);
  return parts.join('\n\n');
}

// ── Extract the `courses` array from the source file ─────────────
// The source file starts with docx imports and helper functions.
// The actual data starts at `const courses = [`.
// Uses a string-aware parser so brackets inside string literals don't
// confuse the depth counter.
function extractCoursesArray(source) {
  const marker = 'const courses = ';
  const start  = source.indexOf(marker);
  if (start === -1) throw new Error('Could not find "const courses = " in source file.');

  const arrayStart = start + marker.length;

  let inString  = false;
  let strChar   = '';
  let depth     = 0;
  let end       = -1;
  let i         = arrayStart;

  while (i < source.length) {
    const ch = source[i];

    if (inString) {
      if (ch === '\\') { i += 2; continue; }   // skip escaped char
      if (ch === strChar) inString = false;
    } else {
      if (ch === '"' || ch === "'" || ch === '`') {
        inString = true;
        strChar  = ch;
      } else if (ch === '[' || ch === '{') {
        depth++;
      } else if (ch === ']' || ch === '}') {
        depth--;
        if (depth === 0) { end = i + 1; break; }
      }
    }
    i++;
  }

  if (end === -1) throw new Error('Could not find end of courses array.');
  return source.slice(arrayStart, end);
}

// ── Convert one source course → FinStack course ───────────────────
function convertCourse(src) {
  const groupNum = src.number.split('.')[0];
  const theme    = GROUP_THEME[groupNum] || GROUP_THEME['1'];
  const courseId = numToId(src.number);
  const lessonId = courseId + '-l1';

  const cards = [];
  src.content.forEach((card, i) => {
    // Main lesson card
    cards.push({
      id:    'c' + (i + 1),
      emoji: cardEmoji(groupNum, i),
      title: card.title,
      body:  buildBody(card),
    });
    // Fun fact → its own separate card
    if (card.funFact) {
      cards.push({
        id:   'c' + (i + 1) + '-fact',
        type: 'funFact',
        emoji: '💡',
        title: 'Le savais-tu ?',
        body:  card.funFact,
      });
    }
  });
  // Mark the very last card
  if (cards.length > 0) cards[cards.length - 1].highlight = true;

  const quiz = src.quiz.map((q, i) => ({
    id:          'q' + (i + 1),
    question:    q.q,
    options:     q.opts,
    correct:     q.correct,
    explanation: q.expl,
  }));

  return {
    id:           courseId,
    number:       src.number,          // kept for reference / sorting
    levelId:      'beginner',
    title:        src.title,
    description:  theme.desc,
    icon:         theme.groupIcon,
    color:        theme.color,
    colorBg:      theme.colorBg,
    prerequisites: prereqToIds(src.prereq),
    lessons: [{
      id:       lessonId,
      title:    src.title,
      duration: src.duration + ' min',
      cards,
      quiz,
    }],
  };
}

// ── Main ──────────────────────────────────────────────────────────
function main() {
  console.log('📂 Reading source:', SOURCE);
  const source = fs.readFileSync(SOURCE, 'utf8');

  console.log('🔍 Extracting courses array…');
  const arraySource = extractCoursesArray(source);

  console.log('⚙️  Evaluating…');
  // vm.runInNewContext safely evaluates the array expression with no side-effects
  const rawCourses = vm.runInNewContext('(' + arraySource + ')');
  console.log(`   Found ${rawCourses.length} courses.`);

  console.log('🔄 Converting…');
  const converted = rawCourses.map(convertCourse);

  // ── Build the output file ──────────────────────────────────────
  const header = `// ─── FinStack Course Data ─────────────────────────────────────
// AUTO-GENERATED — do not edit by hand.
// To update: edit "All courses/courses.js" then run:
//   node tools/convert-courses.js
//
// ${converted.length} courses | Generated ${new Date().toISOString().split('T')[0]}
`;

  const body = `export const COURSES = ${JSON.stringify(converted, null, 2)};

export function getCourse(courseId) {
  return COURSES.find((c) => c.id === courseId) ?? null;
}

export function getLesson(courseId, lessonId) {
  const course = getCourse(courseId);
  return course?.lessons.find((l) => l.id === lessonId) ?? null;
}
`;

  const output = header + '\n' + body;
  fs.writeFileSync(OUTPUT, output, 'utf8');

  console.log(`✅ Written → ${OUTPUT}`);
  console.log('');

  // Print a summary table
  const byGroup = {};
  for (const c of converted) {
    const g = c.number.split('.')[0];
    byGroup[g] = byGroup[g] || [];
    byGroup[g].push(c);
  }
  for (const [g, courses] of Object.entries(byGroup)) {
    const theme = GROUP_THEME[g];
    console.log(`  Groupe ${g} — ${theme.groupTitle}`);
    for (const c of courses) {
      const prereq = c.prerequisites.length ? `← ${c.prerequisites.join(', ')}` : '(libre)';
      const lesson = c.lessons[0];
      console.log(`    ${c.number}  ${c.title.slice(0, 50).padEnd(52)}  ${lesson.cards.length} cartes  ${lesson.quiz.length} Q  ${prereq}`);
    }
    console.log('');
  }
}

main();
