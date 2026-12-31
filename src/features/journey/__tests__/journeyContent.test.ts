import { describe, expect, it } from 'vitest';
import { COURSE_ITEMS } from '@/features/guidedStudy/courseItems';
import { DAYS } from '@/features/guidedStudy/courseMissions';
import { phraseItemId } from '@/features/guidedStudy/itemIds';
import { STREET_SIGNS } from '@/features/street/streetContent';
import { CHORES, MESSAGES, NUMBER_VALUES, PLACES, PROLOGUE_PANELS, TRAIN_PANELS } from '../journeyContent';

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
      ...[...PROLOGUE_PANELS, ...TRAIN_PANELS].flatMap(panel => panel.phrases ?? []),
    ];
    for (const phrase of shown) expect(COURSE_PAIRS).toContain(`${phrase.thai}|${phrase.rom}`);
    for (const message of MESSAGES) expect(message.phrase?.thai ?? '').not.toMatch(/ค่ะ|คะ|ฉัน/);
    const chosen = CHORES.flatMap(chore =>
      chore.questions.flatMap(spec =>
        spec.kind === 'number'
          ? spec.from
          : [spec.thai, ...(spec.kind === 'reply' && spec.cue ? [spec.cue] : []), ...(spec.near ?? [])],
      ),
    );
    for (const thai of [...chosen, ...NUMBER_VALUES.keys()]) expect(COURSE_ITEMS.has(phraseItemId(thai))).toBe(true);
    for (const entry of PLACES.flatMap(place => place.signs)) expect(STREET_SIGNS).toContain(entry.sign);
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
});
