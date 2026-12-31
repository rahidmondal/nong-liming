import { describe, expect, it } from 'vitest';
import { COURSE_ITEMS } from '@/features/guidedStudy/courseItems';
import type { ItemMemory } from '@/features/guidedStudy/missionTypes';
import { analyseThai, firstLetterDay, graphemes, itemsInText, knownItemIds, readText } from '../thaiReading';
import { POSTCARD, STREET_SIGNS } from '../streetContent';

const sym = (thai: string) => `sym:${thai}`;

function row(id: string, patch: Partial<ItemMemory> = {}): ItemMemory {
  return {
    id,
    kind: 'consonant',
    introducedDay: 4,
    status: 'new',
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    lapses: 0,
    learningStep: 0,
    due: 0,
    ...patch,
  };
}

describe('mapping Thai text to course letters', () => {
  it('reads a multi-part vowel with a tone mark inside it', () => {
    expect(itemsInText('เพื่อน').sort()).toEqual([sym('เ–ือ'), sym('พ'), sym('น'), sym('–่')].sort());
  });

  it('keeps combining marks on their letter and gives every part of the vowel the vowel item', () => {
    expect(analyseThai('เพื่อน')).toEqual([
      { text: 'เ', items: [sym('เ–ือ')] },
      { text: 'พื่', items: [sym('พ'), sym('เ–ือ'), sym('–่')] },
      { text: 'อ', items: [sym('เ–ือ')] },
      { text: 'น', items: [sym('น')] },
    ]);
  });

  it('splits graphemes the same way without Intl.Segmenter', () => {
    for (const text of ['ก๋วยเตี๋ยว', 'ห้องน้ำ', 'ไปรษณีย์', 'พรุ่งนี้'])
      expect(graphemes(text, false)).toEqual(graphemes(text));
  });

  it('tells a vowel written with a final consonant from a plain one', () => {
    expect(itemsInText('ก๋วยเตี๋ยว').sort()).toEqual(
      [sym('ก'), sym('–๋'), sym('–ว–'), sym('ย'), sym('เ–ีย'), sym('ต'), sym('ว')].sort(),
    );
    expect(itemsInText('เปิด').sort()).toEqual([sym('เ–ิ–'), sym('ป'), sym('ด')].sort());
    expect(itemsInText('ปิด').sort()).toEqual([sym('ป'), sym('–ิ'), sym('ด')].sort());
  });

  it('reads อ as a consonant or a vowel by position', () => {
    expect(itemsInText('ทางออก').sort()).toEqual([sym('ท'), sym('–า'), sym('ง'), sym('อ'), sym('–อ'), sym('ก')].sort());
    expect(itemsInText('อร่อย').sort()).toEqual([sym('อ'), sym('ร'), sym('–่'), sym('–อย')].sort());
  });

  it('keeps a closing consonant out of the next vowel', () => {
    expect(analyseThai('ทางออก')).toEqual([
      { text: 'ท', items: [sym('ท')] },
      { text: 'า', items: [sym('–า')] },
      { text: 'ง', items: [sym('ง')] },
      { text: 'อ', items: [sym('อ')] },
      { text: 'อ', items: [sym('–อ')] },
      { text: 'ก', items: [sym('ก')] },
    ]);
  });

  it('adds the true cluster rule and the silent mark', () => {
    expect(itemsInText('พรุ่งนี้')).toContain(sym('กร กล คร ปล ตร พร'));
    expect(itemsInText('ไปรษณีย์').sort()).toEqual(
      [sym('ไ–'), sym('ป'), sym('ร'), sym('ษ'), sym('ณ'), sym('–ี'), sym('ย'), sym('–์')].sort(),
    );
  });

  it('maps Thai digits to digit items and ignores spaces and Arabic digits', () => {
    expect(itemsInText('ราคา ๕๐ บาท').sort()).toEqual(
      [sym('ร'), sym('–า'), sym('ค'), sym('๕'), sym('๐'), sym('บ'), sym('ท')].sort(),
    );
    expect(itemsInText('50 ')).toEqual([]);
  });

  it('only uses items the course teaches, for every street string', () => {
    const texts = [...STREET_SIGNS.map(sign => sign.thai), ...POSTCARD.lines.flat().map(word => word.thai)];
    for (const text of texts) {
      const items = itemsInText(text);
      expect(items.length).toBeGreaterThan(0);
      for (const id of items) expect(COURSE_ITEMS.has(id)).toBe(true);
      const thaiLetters = Array.from(text).filter(char => /[\u0E01-\u0E5B]/.test(char));
      for (const glyph of analyseThai(text))
        if (Array.from(glyph.text).some(char => thaiLetters.includes(char))) expect(glyph.items.length).toBeGreaterThan(0);
    }
  });
});

describe('knowing letters', () => {
  it('counts a letter once it has been answered, not when it was only introduced', () => {
    const known = knownItemIds([
      row(sym('ป'), { status: 'learning', lastResult: 'good' }),
      row(sym('–ิ'), { lastResult: 'again' }),
      row(sym('ด')),
      row('phr:ปิด', { status: 'review' }),
    ]);
    expect([...known].sort()).toEqual([sym('ป'), sym('–ิ')].sort());
  });

  it('makes a sign readable only when every letter is known', () => {
    const partial = readText('ปิด', new Set([sym('ป'), sym('–ิ')]));
    expect(partial).toMatchObject({ known: 2, total: 3, readable: false, missing: [sym('ด')] });
    expect(partial.glyphs).toEqual([
      { text: 'ปิ', known: true },
      { text: 'ด', known: false },
    ]);
    expect(readText('ปิด', new Set([sym('ป'), sym('–ิ'), sym('ด')])).readable).toBe(true);
  });

  it('lists missing letters in course order', () => {
    const { missing } = readText('ร้านค้า', new Set());
    const days = missing.map(id => COURSE_ITEMS.get(id)?.introducedDay ?? 0);
    expect(days).toEqual([...days].sort((a, b) => a - b));
  });

  it('starts letters on the first day that teaches them', () => {
    expect(firstLetterDay()).toBe(4);
  });
});
