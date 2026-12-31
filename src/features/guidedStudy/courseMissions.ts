import content from './course/courseContent.json';
import type { CourseDay } from './coursePlan';
import { phraseItemId, ruleItemId, symbolItemId } from './itemIds';
import { speechVariants } from './speech';
import type { CourseSymbol, Exercise, Mission, PassMark, Phrase } from './missionTypes';

interface DayContent {
  day: number;
  newSymbols: CourseSymbol[];
  newRules: string[];
  speak: Phrase[];
  read: Phrase[];
  reviewFrom: number[];
  drill: string[];
  check: { q: string; a: string }[];
}

type Taught = Phrase & { day: number };

export const DAYS: DayContent[] = content.days;
const GENDERED = /ครับ|ค่ะ|คะ|ผม|ฉัน/;
const HIGH_IN_SPEECH = /ไหม|ฉัน/;
const TONE_MARKS = /[\u0300\u0301\u0302\u030c]/g;
const ORDINALS = new Map([
  ['1', 'st'],
  ['2', 'nd'],
  ['3', 'rd'],
]);
const CHECKPOINTS = new Map([
  [30, { spoken: 15, spokenNeeded: 12, readNeeded: 6 }],
  [45, { spoken: 20, spokenNeeded: 16, readNeeded: 7 }],
]);

export function seedOf(text: string): number {
  let seed = 2166136261;
  for (const char of text) seed = Math.imul(seed ^ (char.codePointAt(0) ?? 0), 16777619) >>> 0;
  return seed;
}

export function shuffled<T>(items: T[], key: (item: T) => string, seed: string): T[] {
  return [...items].sort((a, b) => seedOf(seed + key(a)) - seedOf(seed + key(b)));
}

export function shortMeaning(english: string): string {
  const parts = english
    .replace(/\s*\([^)]*\)/g, '')
    .split(' / ')
    .map(part => part.trim());
  return [...new Set(parts)].join(' / ');
}

function splitVariants(phrase: Phrase): Phrase[] {
  const thai = phrase.thai.split(' / ');
  const rom = phrase.rom.split(' / ');
  const english = shortMeaning(phrase.en).split(' / ');
  if (GENDERED.test(phrase.thai) || thai.length !== rom.length || thai.length !== english.length) return [phrase];
  if (thai.length === 1) return [phrase];
  return thai.map((text, i) => ({ thai: text, rom: rom[i], en: english[i] }));
}

export function phrasesOf(day: number, field: 'speak' | 'read'): Taught[] {
  return DAYS[day - 1][field].flatMap(splitVariants).map(phrase => ({ ...phrase, day }));
}

function senses(english: string): string[] {
  return shortMeaning(english)
    .toLowerCase()
    .split(/[;,.?!/:…]| - |\bor\b/)
    .map(part => part.trim())
    .filter(Boolean);
}

export function clashes(a: Phrase, b: Phrase): boolean {
  if (a.rom.includes(b.rom) || b.rom.includes(a.rom)) return true;
  const other = senses(b.en);
  return senses(a.en).some(sense => other.includes(sense));
}

function choice(
  exercise: Omit<Exercise, 'kind' | 'options' | 'answer'>,
  correct: string,
  distractors: string[],
): Exercise {
  const options = [correct, ...distractors].map((label, i) => ({ id: `${exercise.id}-${String(i)}`, label }));
  return {
    ...exercise,
    kind: 'choice',
    options: shuffled(options, option => option.label, `${exercise.id}-order`),
    answer: [`${exercise.id}-0`],
  };
}

export function recall(exercise: Omit<Exercise, 'kind' | 'options' | 'answer'>): Exercise {
  return {
    ...exercise,
    kind: 'recall',
    options: [
      { id: 'yes', label: 'I got it right' },
      { id: 'no', label: 'Not yet' },
    ],
    answer: ['yes'],
  };
}

function revealOf(phrase: Phrase): Exercise['reveal'] {
  return { thai: phrase.thai, romanization: phrase.rom, meaning: phrase.en };
}

function origin(phrase: Taught, today: number): string {
  return phrase.day === today ? '' : `From day ${String(phrase.day)}.`;
}

function otherNumbers(label: string, seed: string): string[] {
  const last = /\d(?!\d)/.exec(label)?.[0];
  const digits = shuffled(
    ['1', '2', '3', '4', '5', '6', '7', '8', '9'].filter(
      digit => digit !== last && (!label.includes('24 hours') || digit < '4'),
    ),
    digit => digit,
    seed,
  ).slice(0, 3);
  return digits.map(digit =>
    label
      .replace(/\d(?!\d)/, digit)
      .replace(/(\d)(?:st|nd|rd|th)\b/, (_, end: string) => end + (ORDINALS.get(end) ?? 'th')),
  );
}

export function meaningQuestion(id: string, phrase: Taught, today: number, mode: 'listen' | 'read'): Exercise {
  const correct = shortMeaning(phrase.en);
  const labels = new Set([correct.toLowerCase()]);
  const candidates = DAYS.slice(0, today)
    .flatMap(day => [...phrasesOf(day.day, 'speak'), ...phrasesOf(day.day, 'read')])
    .filter(item => {
      const label = shortMeaning(item.en).toLowerCase();
      if (labels.has(label) || clashes(item, phrase)) return false;
      labels.add(label);
      return true;
    })
    .map(item => shortMeaning(item.en))
    .sort((a, b) => Math.abs(a.length - correct.length) - Math.abs(b.length - correct.length))
    .slice(0, 10);
  const distractors = /\d/.test(correct)
    ? otherNumbers(correct, id)
    : shuffled(candidates, label => label, id).slice(0, 3);
  const spoken = speechVariants(phrase.thai);
  const variant = seedOf(id) % spoken.length;
  const romanization = phrase.rom.split(' / ').at(variant) ?? phrase.rom;
  return choice(
    {
      id,
      prompt: mode === 'listen' ? 'Listen. What does it mean?' : 'What does this mean?',
      cue: mode === 'read' ? phrase.thai : undefined,
      listening: mode === 'listen' ? { text: spoken[variant], romanization } : undefined,
      reveal: revealOf(phrase),
      hint: `It sounds like: ${mode === 'listen' ? romanization : phrase.rom}`,
      explanation: origin(phrase, today),
      fromDay: phrase.day,
      skill: mode === 'listen' ? 'listening' : 'reading',
      items: [phraseItemId(phrase.thai)],
    },
    correct,
    distractors,
  );
}

function wrongTones(phrase: Phrase): string[] {
  const cut = Math.max(phrase.rom.lastIndexOf(' '), phrase.rom.lastIndexOf('-')) + 1;
  const syllable = phrase.rom.slice(cut).normalize('NFD').replace(TONE_MARKS, '');
  const marks = ['', '\u0300', '\u0302', '\u030c', ...(HIGH_IN_SPEECH.test(phrase.thai) ? [] : ['\u0301'])];
  return marks
    .map(mark => phrase.rom.slice(0, cut) + syllable.replace(/[aeiou]/, vowel => vowel + mark).normalize('NFC'))
    .filter(rom => rom !== phrase.rom);
}

function isShort(phrase: Phrase): boolean {
  return /^\S+$/.test(phrase.rom) && phrase.rom.split('-').length <= 2;
}

function soundQuestion(id: string, phrase: Taught, today: number): Exercise {
  const tones = shuffled(wrongTones(phrase), rom => rom, id).slice(0, 2);
  const others = DAYS.slice(0, today)
    .flatMap(day => phrasesOf(day.day, 'read'))
    .filter(item => isShort(item) && item.rom !== phrase.rom && !tones.includes(item.rom))
    .map(item => item.rom);
  return choice(
    {
      id,
      prompt: 'How do you read this aloud?',
      cue: phrase.thai,
      reveal: revealOf(phrase),
      hint: `It means “${shortMeaning(phrase.en)}”.`,
      explanation: origin(phrase, today),
      fromDay: phrase.day,
      skill: 'reading',
      items: [phraseItemId(phrase.thai)],
    },
    phrase.rom,
    [...tones, ...shuffled([...new Set(others)], rom => rom, id).slice(0, 1)],
  );
}

export function readQuestion(id: string, phrase: Taught, today: number): Exercise {
  return isShort(phrase) ? soundQuestion(id, phrase, today) : meaningQuestion(id, phrase, today, 'read');
}

function openingOf(romanization: string): string {
  const syllables = romanization.replace(/^[…\s]+/, '').split(/[\s-]+/);
  if (syllables.length > 1) return syllables[0];
  return /^[^aeiou]*/.exec(syllables[0].normalize('NFD'))?.[0] ?? '';
}

export function sayQuestion(id: string, phrase: Taught, today: number): Exercise {
  const openings = [...new Set(phrase.rom.split(' / ').map(openingOf))].filter(Boolean);
  return recall({
    id,
    prompt: `Say in Thai: “${phrase.en.replace(/; usually said [^)]*/, '')}”`,
    reveal: revealOf(phrase),
    hint:
      openings.length > 0
        ? `It starts with: ${openings.map(opening => `${opening}…`).join(' / ')}`
        : 'It starts with a vowel sound.',
    explanation: origin(phrase, today),
    fromDay: phrase.day,
    skill: 'speaking',
    items: [phraseItemId(phrase.thai)],
  });
}

type SymbolKind = 'consonant' | 'vowel' | 'digit';

export function symbolKind(symbol: CourseSymbol): SymbolKind | undefined {
  if (symbol.class && symbol.thai.length === 1) return 'consonant';
  if (/^\d$/.test(symbol.sound)) return 'digit';
  return symbol.name.includes('vowel') ? 'vowel' : undefined;
}

function sameSound(a: CourseSymbol, b: CourseSymbol): boolean {
  const first = (symbol: CourseSymbol) => symbol.sound.split(' ')[0];
  const words = (symbol: CourseSymbol) => symbol.sound.split(/[^a-z\d]+/);
  return words(a).includes(first(b)) || words(b).includes(first(a));
}

const SYMBOL_PROMPTS: Record<SymbolKind, string> = {
  consonant: 'What sound does this letter make?',
  vowel: 'What sound does this vowel sign make?',
  digit: 'Which number is this?',
};

export function symbolQuestion(id: string, symbol: CourseSymbol, today: number): Exercise[] {
  const kind = symbolKind(symbol);
  if (!kind) return [];
  const others = shuffled(
    DAYS.slice(0, today)
      .flatMap(day => day.newSymbols)
      .filter(item => symbolKind(item) && !sameSound(item, symbol)),
    item => item.thai,
    id,
  );
  const ranked = [
    ...others.filter(item => symbolKind(item) === kind),
    ...others.filter(item => symbolKind(item) !== kind),
  ];
  const example = DAYS[today - 1].read.find(phrase => phrase.thai.includes(symbol.thai.replace('–', '')));
  const hints: Record<SymbolKind, string> = {
    consonant: `Its name is ${symbol.name}. The name starts with its sound.`,
    vowel: example ? `You read it today in ${example.thai} (${example.rom}).` : symbol.tip,
    digit: symbol.tip,
  };
  return [
    choice(
      {
        id,
        prompt: SYMBOL_PROMPTS[kind],
        cue: symbol.thai,
        reveal: { thai: symbol.thai, romanization: symbol.name, meaning: symbol.sound },
        hint: hints[kind],
        explanation: symbol.tip,
        skill: 'letters',
        items: [symbolItemId(symbol.thai)],
      },
      symbol.sound,
      [...new Set(ranked.map(item => item.sound))].slice(0, 3),
    ),
  ];
}

function checkQuestions(prefix: string, content: DayContent, isLesson: boolean): Exercise[] {
  return content.check.map((item, i) =>
    recall({
      id: `${prefix}-check-${String(i + 1)}`,
      prompt: item.q,
      reveal: { meaning: item.a },
      hint: isLesson
        ? 'The answer is in today’s lesson. Open “Lesson notes” to find it, then say it aloud.'
        : 'This comes from an earlier lesson. Say what you remember, then check.',
      explanation: '',
      skill: 'rules',
      items: [ruleItemId(content.day, i)],
    }),
  );
}

function pickFrom(items: Taught[], today: number): Taught[] {
  return items.length === 0 ? [] : [items[today % items.length]];
}

function warmUp(prefix: string, content: DayContent, everySource: boolean): Exercise[] {
  const today = content.day;
  const sources = everySource ? content.reviewFrom : content.reviewFrom.slice(0, 4);
  return sources.flatMap((source, i) => {
    const say = pickFrom(phrasesOf(source, 'speak'), today).map(phrase =>
      sayQuestion(`${prefix}-back-${String(source)}-say`, phrase, today),
    );
    const readable = pickFrom(phrasesOf(source, 'read'), today);
    const recognise =
      readable.length > 0
        ? readable.map(phrase => readQuestion(`${prefix}-back-${String(source)}-read`, phrase, today))
        : pickFrom(phrasesOf(source, 'speak'), today + 1).map(phrase =>
            meaningQuestion(`${prefix}-back-${String(source)}-listen`, phrase, today, 'listen'),
          );
    if (everySource) return [...recognise, ...say];
    return i % 2 === 0 ? recognise : say;
  });
}

function lessonExercises(prefix: string, content: DayContent): Exercise[] {
  const today = content.day;
  const speak = phrasesOf(today, 'speak');
  const heard = shuffled(speak, phrase => phrase.thai, prefix).slice(0, 5);
  const read = shuffled(phrasesOf(today, 'read'), phrase => phrase.thai, prefix).slice(0, 5);
  return [
    ...warmUp(prefix, content, false),
    ...heard.map((phrase, i) => meaningQuestion(`${prefix}-listen-${String(i + 1)}`, phrase, today, 'listen')),
    ...content.newSymbols.flatMap((symbol, i) => symbolQuestion(`${prefix}-letter-${String(i + 1)}`, symbol, today)),
    ...read.map((phrase, i) => readQuestion(`${prefix}-read-${String(i + 1)}`, phrase, today)),
    ...speak.slice(-4).map((phrase, i) => sayQuestion(`${prefix}-say-${String(i + 1)}`, phrase, today)),
    ...checkQuestions(prefix, content, true),
  ];
}

function reviewExercises(prefix: string, content: DayContent): Exercise[] {
  const today = content.day;
  return [
    ...warmUp(prefix, content, true),
    ...phrasesOf(today, 'read').map((phrase, i) => readQuestion(`${prefix}-read-${String(i + 1)}`, phrase, today)),
    ...phrasesOf(today, 'speak').map((phrase, i) => sayQuestion(`${prefix}-say-${String(i + 1)}`, phrase, today)),
    ...checkQuestions(prefix, content, false),
  ];
}

function checkpointExercises(prefix: string, content: DayContent, spoken: number): Exercise[] {
  const today = content.day;
  const seen = new Set<string>();
  const pool = DAYS.slice(0, today - 1)
    .flatMap(day => phrasesOf(day.day, 'speak'))
    .filter(phrase => {
      const meaning = shortMeaning(phrase.en).toLowerCase();
      if (seen.has(meaning)) return false;
      seen.add(meaning);
      return true;
    });
  const speaking = Array.from({ length: spoken }, (_, i) => pool[Math.floor(((i + 0.5) * pool.length) / spoken)]);
  return [
    ...speaking.map((phrase, i) => sayQuestion(`${prefix}-say-${String(i + 1)}`, phrase, today)),
    ...phrasesOf(today, 'read').map((phrase, i) =>
      recall({
        id: `${prefix}-read-${String(i + 1)}`,
        prompt: 'Read this aloud, with the right tones.',
        cue: phrase.thai,
        reveal: revealOf(phrase),
        hint: `It means “${shortMeaning(phrase.en)}”.`,
        explanation: '',
        skill: 'reading',
        items: [phraseItemId(phrase.thai)],
      }),
    ),
  ];
}

function buildMission(day: CourseDay): Mission {
  const today = DAYS[day.day - 1];
  const prefix = `d${String(day.day).padStart(2, '0')}`;
  const checkpoint = CHECKPOINTS.get(day.day);
  const passMarks: PassMark[] | undefined = checkpoint && [
    { skill: 'speaking', needed: checkpoint.spokenNeeded, total: checkpoint.spoken },
    { skill: 'reading', needed: checkpoint.readNeeded, total: today.read.length },
  ];
  const exercises = checkpoint
    ? checkpointExercises(prefix, today, checkpoint.spoken)
    : day.kind === 'review'
      ? reviewExercises(prefix, today)
      : lessonExercises(prefix, today);
  return {
    id: day.missionId,
    title: day.title,
    subtitle: `Day ${String(day.day)}`,
    track: day.kind !== 'lesson' ? 'tones' : today.read.length > 0 ? 'script' : 'conversation',
    emoji: '',
    minutes: day.minutes,
    outcome: day.goal,
    introduction: '',
    notes: [],
    course: {
      day: day.day,
      symbols: today.newSymbols,
      rules: today.newRules,
      speak: today.speak,
      read: today.read,
      drill: checkpoint ? [] : today.drill,
      romanizationKey: content.romanizationKey,
    },
    passMarks,
    exercises,
  };
}

const built = new Map<string, Mission>();

export function getDayMission(day: CourseDay): Mission {
  const known = built.get(day.id);
  if (known) return known;
  const mission = buildMission(day);
  built.set(day.id, mission);
  return mission;
}
