import { describe, expect, it } from 'vitest';
import { getDayMission } from '../courseMissions';
import { COURSE_DAYS } from '../coursePlan';
import { COURSE_ITEMS } from '../courseItems';

const missions = COURSE_DAYS.map(getDayMission);

describe('course items', () => {
  it('tags every course exercise with items the course has already introduced', () => {
    const exercises = missions.flatMap(mission => mission.exercises.map(exercise => ({ mission, exercise })));
    const tagged = exercises.filter(({ exercise }) => (exercise.items ?? []).length > 0);
    expect(tagged).toHaveLength(exercises.length);
    for (const { mission, exercise } of exercises)
      for (const id of exercise.items ?? []) {
        const item = COURSE_ITEMS.get(id);
        expect(item, id).toBeDefined();
        expect(item?.introducedDay).toBeLessThanOrEqual(mission.course?.day ?? 0);
      }
  });

  it('gives every taught symbol, phrase and check its own stable id', () => {
    const kinds = new Map<string, number>();
    for (const item of COURSE_ITEMS.values()) kinds.set(item.kind, (kinds.get(item.kind) ?? 0) + 1);
    expect(COURSE_ITEMS.get('sym:ก')).toMatchObject({ kind: 'consonant', introducedDay: 6 });
    expect(COURSE_ITEMS.get('sym:–่')).toMatchObject({ kind: 'tone', introducedDay: 17 });
    expect(COURSE_ITEMS.get('phr:ใช่')).toMatchObject({ kind: 'phrase', introducedDay: 1 });
    expect(COURSE_ITEMS.get('rule:d01-1')).toMatchObject({ kind: 'rule', introducedDay: 1 });
    expect(Object.fromEntries(kinds)).toMatchObject({ tone: 4, digit: 10 });
  });
});
