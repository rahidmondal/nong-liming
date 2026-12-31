import { COURSE_ITEMS, type CourseItem } from '@/features/guidedStudy/courseItems';
import type { ItemMemory } from '@/features/guidedStudy/missionTypes';

type Part = { slot: 'C' | 'F' } | { char: string };

interface Template {
  id: string;
  parts: Part[];
}

export interface Glyph {
  text: string;
  items: string[];
}

export interface GlyphReading {
  text: string;
  known: boolean;
}

export interface Reading {
  glyphs: GlyphReading[];
  items: string[];
  known: number;
  total: number;
  readable: boolean;
  missing: string[];
}

const COMBINING = /[\u0E31\u0E33-\u0E3A\u0E47-\u0E4E]/;
const CONSONANT = /[\u0E01-\u0E2E]/;
const TRANSPARENT = new Set(['\u0E48', '\u0E49', '\u0E4A', '\u0E4B', '\u0E4C']);
const CLUSTERS = new Set([
  'กร', 'กล', 'กว', 'ขร', 'ขล', 'ขว', 'คร', 'คล', 'คว', 'ตร', 'ปร', 'ปล', 'พร', 'พล', 'ผล', 'บร', 'บล', 'ฟร', 'ฟล', 'ดร', 'ทร',
  'หง', 'หญ', 'หน', 'หม', 'หย', 'หร', 'หล', 'หว', 'อย',
]);

function symbolItems(): Extract<CourseItem, { symbol: unknown }>[] {
  return [...COURSE_ITEMS.values()].flatMap(item => ('symbol' in item ? [item] : []));
}

function buildTables() {
  const direct = new Map<string, string>();
  const pairs = new Map<string, string>();
  const templates: Template[] = [];
  const fallback = new Map<string, string>();
  for (const item of symbolItems()) {
    const thai = item.symbol.thai;
    if (item.kind === 'vowel' && thai.includes('–')) {
      const chars = Array.from(thai);
      const parts: Part[] = chars.map((char, i) =>
        char === '–' ? { slot: chars.slice(0, i).includes('–') ? 'F' : 'C' } : { char },
      );
      templates.push({ id: item.id, parts });
      const literals = parts.flatMap(part => ('char' in part ? [part.char] : []));
      if (literals.length === 1 && !fallback.has(literals[0])) fallback.set(literals[0], item.id);
      continue;
    }
    const bare = thai.replaceAll('–', '');
    if (Array.from(bare).length === 1) {
      direct.set(bare, item.id);
      continue;
    }
    for (const pair of thai.split(' ')) if (Array.from(pair).length === 2) pairs.set(pair, item.id);
  }
  templates.sort((a, b) => b.parts.length - a.parts.length);
  return { direct, pairs, templates, fallback };
}

const TABLES = buildTables();

const SEGMENTER: Intl.Segmenter | null = (() => {
  try {
    return typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('th', { granularity: 'grapheme' }) : null;
  } catch {
    return null;
  }
})();

export function graphemes(text: string, useSegmenter = true): string[] {
  if (useSegmenter && SEGMENTER) return Array.from(SEGMENTER.segment(text), part => part.segment);
  const out: string[] = [];
  for (const char of text) {
    if (out.length > 0 && COMBINING.test(char)) out[out.length - 1] += char;
    else out.push(char);
  }
  return out;
}

function initialLengths(chars: string[], at: number): number[] {
  if (!CONSONANT.test(chars[at] ?? '')) return [];
  const next = chars[at + 1] ?? '';
  return CONSONANT.test(next) && CLUSTERS.has(chars[at] + next) ? [2, 1] : [1];
}

interface Match {
  literals: number[];
  initial: [number, number];
  end: number;
}

function matchFrom(chars: string[], start: number, parts: Part[], index: number, found: Omit<Match, 'end'>): Match | null {
  let at = start;
  if (index > 0) while (TRANSPARENT.has(chars[at] ?? '')) at++;
  if (index === parts.length) return { ...found, end: start };
  const part = parts[index];
  if ('char' in part) {
    if (chars[at] !== part.char) return null;
    return matchFrom(chars, at + 1, parts, index + 1, { ...found, literals: [...found.literals, at] });
  }
  if (part.slot === 'F') {
    if (!CONSONANT.test(chars[at] ?? '')) return null;
    return matchFrom(chars, at + 1, parts, index + 1, found);
  }
  for (const length of initialLengths(chars, at)) {
    const match = matchFrom(chars, at + length, parts, index + 1, { ...found, initial: [at, length] });
    if (match) return match;
  }
  return null;
}

function matchTemplate(chars: string[], at: number): { id: string; match: Match } | null {
  for (const template of TABLES.templates) {
    const match = matchFrom(chars, at, template.parts, 0, { literals: [], initial: [-1, 0] });
    if (match) return { id: template.id, match };
  }
  return null;
}

function closesPrevious(chars: string[], at: number, match: Match): boolean {
  return match.initial[1] === 1 && match.literals[0] === at + 1 && matchTemplate(chars, at + 1) !== null;
}

function itemsPerChar(chars: string[]): Set<string>[] {
  const items = chars.map(() => new Set<string>());
  const vowelAt = new Set<number>();
  let i = 0;
  let syllableEnd = -1;
  while (i < chars.length) {
    let next = i + 1;
    const found = matchTemplate(chars, i);
    if (found && !(i === syllableEnd && closesPrevious(chars, i, found.match))) {
      const { id, match } = found;
      for (const at of match.literals) {
        items[at].add(id);
        vowelAt.add(at);
      }
      const [first, length] = match.initial;
      const pair = length === 2 ? TABLES.pairs.get(chars[first] + chars[first + 1]) : undefined;
      if (pair) {
        items[first].add(pair);
        items[first + 1].add(pair);
      }
      next = Math.max(next, match.end);
      syllableEnd = next;
    }
    i = next;
  }
  chars.forEach((char, at) => {
    if (vowelAt.has(at)) return;
    const id = TABLES.direct.get(char) ?? TABLES.fallback.get(char);
    if (id) items[at].add(id);
  });
  return items;
}

export function analyseThai(text: string, useSegmenter = true): Glyph[] {
  const chars = Array.from(text);
  const perChar = itemsPerChar(chars);
  let at = 0;
  return graphemes(text, useSegmenter).map(part => {
    const length = Array.from(part).length;
    const items = new Set<string>();
    for (let k = at; k < at + length; k++) for (const id of perChar[k] ?? []) items.add(id);
    at += length;
    return { text: part, items: [...items] };
  });
}

export function itemsInText(text: string): string[] {
  return [...new Set(analyseThai(text).flatMap(glyph => glyph.items))];
}

export function isAnswered(row: Pick<ItemMemory, 'status' | 'lastResult'>): boolean {
  return row.status !== 'new' || row.lastResult !== undefined;
}

export function knownItemIds(rows: readonly ItemMemory[]): Set<string> {
  return new Set(rows.filter(row => row.id.startsWith('sym:') && isAnswered(row)).map(row => row.id));
}

export function readText(text: string, known: ReadonlySet<string>): Reading {
  const glyphs = analyseThai(text);
  const items = [...new Set(glyphs.flatMap(glyph => glyph.items))];
  const missing = items
    .filter(id => !known.has(id))
    .sort((a, b) => (COURSE_ITEMS.get(a)?.introducedDay ?? 0) - (COURSE_ITEMS.get(b)?.introducedDay ?? 0));
  return {
    glyphs: glyphs.map(glyph => ({ text: glyph.text, known: glyph.items.every(id => known.has(id)) })),
    items,
    known: items.length - missing.length,
    total: items.length,
    readable: missing.length === 0,
    missing,
  };
}

export function firstLetterDay(): number {
  return Math.min(...symbolItems().map(item => item.introducedDay));
}
