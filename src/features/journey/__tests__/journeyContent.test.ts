import { describe, expect, it } from 'vitest';
import { COURSE_ITEMS } from '@/features/guidedStudy/courseItems';
import { DAYS } from '@/features/guidedStudy/courseMissions';
import { phraseItemId } from '@/features/guidedStudy/itemIds';
import { STREET_SIGNS } from '@/features/street/streetContent';
import {
  BUS_PANELS,
  CHORES,
  MESSAGES,
  NUMBER_VALUES,
  PLACES,
  PROLOGUE_PANELS,
  REUNION_MENU,
  REUNION_PANELS,
  THANK_YOU,
  TRAIN_PANELS,
} from '../journeyContent';
import { PLACE_CITY } from '../journeyTypes';

const COURSE_PAIRS = new Set(
  DAYS.flatMap(day => [...day.speak, ...day.read]).flatMap(phrase => {
    const thai = phrase.thai.split(' / ');
    const rom = phrase.rom.split(' / ');
    const whole = `${phrase.thai}|${phrase.rom}`;
    return thai.length === rom.length ? [whole, ...thai.map((text, i) => `${text}|${rom[i]}`)] : [whole];
  }),
);

function dayOf(thai: string): number {
  return COURSE_ITEMS.get(phraseItemId(thai))?.introducedDay ?? Infinity;
}

describe('journey content', () => {
  it('shows only vetted Thai from the course', () => {
    const shown = [
      ...MESSAGES.flatMap(message => (message.phrase ? [message.phrase] : [])),
      ...[...PROLOGUE_PANELS, ...TRAIN_PANELS, ...BUS_PANELS, ...REUNION_PANELS].flatMap(panel => panel.phrases ?? []),
      THANK_YOU.phrase,
    ];
    for (const phrase of shown) expect(COURSE_PAIRS).toContain(`${phrase.thai}|${phrase.rom}`);
    for (const message of [...MESSAGES, THANK_YOU]) expect(message.phrase?.thai ?? '').not.toMatch(/ค่ะ|คะ|ฉัน/);
    for (const thai of REUNION_MENU) expect(dayOf(thai)).toBe(44);
    const chosen = CHORES.flatMap(chore =>
      chore.questions.flatMap(spec =>
        spec.kind === 'number'
          ? spec.from
          : [spec.thai, ...(spec.kind === 'reply' && spec.cue ? [spec.cue] : []), ...(spec.near ?? [])],
      ),
    );
    for (const thai of [...chosen, ...NUMBER_VALUES.keys()]) expect(COURSE_ITEMS.has(phraseItemId(thai))).toBe(true);
    for (const { sign } of PLACES.flatMap(place => place.signs))
      if (!STREET_SIGNS.includes(sign as never)) expect(COURSE_PAIRS).toContain(`${sign.thai}|${sign.rom}`);
  });

  it('only tests what the chore’s course day has taught', () => {
    for (const chore of CHORES)
      for (const spec of chore.questions) {
        const days =
          spec.kind === 'number'
            ? [Math.min(...spec.from.map(dayOf))]
            : [dayOf(spec.thai), ...(spec.kind === 'reply' && spec.cue ? [dayOf(spec.cue)] : [])];
        for (const day of days) expect(day).toBeLessThanOrEqual(chore.requiresDay);
      }
  });

  it('tests Pattaya jobs only on their own course day', () => {
    for (const chore of CHORES.filter(entry => PLACE_CITY[entry.place] === 'pattaya'))
      for (const spec of chore.questions)
        if (spec.kind !== 'number') expect(dayOf(spec.thai), chore.id).toBe(chore.requiresDay);
  });
});
