import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDayMission } from '../courseMissions';
import { COURSE_DAYS } from '../coursePlan';
import { COURSE_ITEMS, itemsIntroducedOn } from '../courseItems';
import { saveMissionAction } from '../missionRepository';
import { buildReviewMission } from '../reviewMission';
import type { ItemMemory } from '../missionTypes';

const store = vi.hoisted(() => ({ progress: new Map<string, unknown>(), items: new Map<string, unknown>() }));
vi.mock('@/lib/db', () => ({
  db: {
    missionProgress: {
      get: (id: string) => Promise.resolve(store.progress.get(id)),
      put: (row: { id: string }) => Promise.resolve(store.progress.set(row.id, row)),
    },
    itemMemory: {
      bulkGet: (ids: string[]) => Promise.resolve(ids.map(id => store.items.get(id))),
      bulkPut: (rows: { id: string }[]) => {
        for (const row of rows) store.items.set(row.id, row);
        return Promise.resolve();
      },
      toArray: () => Promise.resolve([...store.items.values()]),
    },
    transaction: (_mode: string, _tables: unknown, action: () => Promise<unknown>) => action(),
  },
}));

const mission = getDayMission(COURSE_DAYS[3]);
const exercise = mission.exercises[0];
const wrong = exercise.options.find(option => !exercise.answer.includes(option.id))?.id ?? 'no';
const memory = (id: string) => store.items.get(id) as ItemMemory | undefined;
const itemOf = (index: number) => (mission.exercises[index].items ?? [])[0];

async function answer(selected: string[], hint = false) {
  let { progress } = await saveMissionAction('day', mission, { type: 'open' });
  if (hint) ({ progress } = await saveMissionAction('day', mission, { type: 'hint' }, progress.updatedAt));
  return saveMissionAction('day', mission, { type: 'answer', selected }, progress.updatedAt);
}

describe('remembering items from course answers', () => {
  beforeEach(() => {
    store.progress.clear();
    store.items.clear();
  });

  it('grades a first answer without help as good', async () => {
    await answer(exercise.answer);
    expect(memory(itemOf(0))).toMatchObject({
      status: 'review',
      lastResult: 'good',
      introducedDay: COURSE_ITEMS.get(itemOf(0))?.introducedDay,
    });
  });

  it('grades a first answer after a hint as hard', async () => {
    await answer(exercise.answer, true);
    expect(memory(itemOf(0))).toMatchObject({ status: 'learning', lastResult: 'hard' });
  });

  it('only grades the first attempt at an exercise', async () => {
    const { progress } = await answer([wrong]);
    const missed = memory(itemOf(0));
    expect(missed).toMatchObject({ lastResult: 'again' });
    const retry = await saveMissionAction('day', mission, { type: 'continue' }, progress.updatedAt);
    await saveMissionAction('day', mission, { type: 'answer', selected: exercise.answer }, retry.progress.updatedAt);
    expect(memory(itemOf(0))).toEqual(missed);
  });

  it('grades an item once per run, by the first exercise that reaches it', async () => {
    const day = getDayMission(COURSE_DAYS[0]);
    const listen = day.exercises.findIndex(e => e.id === 'd01-listen-4');
    const say = day.exercises.findIndex(e => e.id === 'd01-say-4');
    expect(listen).toBeGreaterThanOrEqual(0);
    expect(say).toBeGreaterThan(listen);
    expect(day.exercises[listen].items).toContain('phr:ไหม');
    expect(day.exercises[say].items).toContain('phr:ไหม');
    let { progress } = await saveMissionAction('day', day, { type: 'open' });
    let missed: ItemMemory | undefined;
    for (const [i, current] of day.exercises.slice(0, say + 1).entries()) {
      if (i === listen) {
        const other = current.options.find(option => !current.answer.includes(option.id))?.id ?? 'no';
        ({ progress } = await saveMissionAction('day', day, { type: 'answer', selected: [other] }, progress.updatedAt));
        missed = memory('phr:ไหม');
        ({ progress } = await saveMissionAction('day', day, { type: 'continue' }, progress.updatedAt));
      }
      ({ progress } = await saveMissionAction(
        'day',
        day,
        { type: 'answer', selected: current.answer },
        progress.updatedAt,
      ));
      ({ progress } = await saveMissionAction('day', day, { type: 'continue' }, progress.updatedAt));
    }
    expect(missed).toMatchObject({ status: 'learning', lastResult: 'again' });
    expect(memory('phr:ไหม')).toEqual(missed);
  });

  it('records nothing for an answer from a stale tab', async () => {
    const { progress } = await saveMissionAction('day', mission, { type: 'open' });
    await saveMissionAction('day', mission, { type: 'start' }, progress.updatedAt);
    const late = await saveMissionAction(
      'day',
      mission,
      { type: 'answer', selected: exercise.answer },
      progress.updatedAt,
    );
    expect(late.stale).toBe(true);
    expect(store.items.size).toBe(0);
  });

  it('introduces the rest of the day when the lesson is finished', async () => {
    let { progress } = await saveMissionAction('day', mission, { type: 'open' });
    for (const item of mission.exercises) {
      ({ progress } = await saveMissionAction(
        'day',
        mission,
        { type: 'answer', selected: item.answer },
        progress.updatedAt,
      ));
      ({ progress } = await saveMissionAction('day', mission, { type: 'continue' }, progress.updatedAt));
    }
    expect(progress.run.completed).toBe(true);
    for (const item of itemsIntroducedOn(4)) expect(memory(item.id), item.id).toBeDefined();
    const untested = itemsIntroducedOn(4).filter(item => !mission.exercises.some(e => e.items?.includes(item.id)));
    for (const item of untested) expect(memory(item.id)).toMatchObject({ status: 'new' });
  });

  it('does not introduce the rest of the day when a checkpoint is failed', async () => {
    const checkpoint = getDayMission(COURSE_DAYS[29]);
    let { progress } = await saveMissionAction('day', checkpoint, { type: 'open' });
    for (const current of checkpoint.exercises) {
      ({ progress } = await saveMissionAction('day', checkpoint, { type: 'hint' }, progress.updatedAt));
      ({ progress } = await saveMissionAction(
        'day',
        checkpoint,
        { type: 'answer', selected: current.answer },
        progress.updatedAt,
      ));
      ({ progress } = await saveMissionAction('day', checkpoint, { type: 'continue' }, progress.updatedAt));
    }
    expect(progress.run.completed).toBe(true);
    expect(progress.lastCompletedAt).toBeUndefined();
    const untested = itemsIntroducedOn(30).filter(item => !checkpoint.exercises.some(e => e.items?.includes(item.id)));
    expect(untested.length).toBeGreaterThan(0);
    for (const item of untested) expect(memory(item.id), item.id).toBeUndefined();
  });

  it('records answers to a review mission through the same path', async () => {
    const review = buildReviewMission([{ id: 'sym:ม' }, { id: 'rule:d02-1' }]);
    if (!review) throw new Error('Review mission missing');
    const first = review.exercises[0];
    const { progress } = await saveMissionAction('review', review, { type: 'open' });
    await saveMissionAction('review', review, { type: 'answer', selected: first.answer }, progress.updatedAt);
    expect(memory('sym:ม')).toMatchObject({ status: 'review', lastResult: 'good' });
    expect(memory('rule:d02-1')).toBeUndefined();
  });
});
