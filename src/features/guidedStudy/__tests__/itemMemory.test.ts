import { beforeEach, describe, expect, it, vi } from 'vitest';
import { COURSE_DAYS } from '../coursePlan';
import { COURSE_ITEMS } from '../courseItems';
import { dueItemsFrom, getTodayPlan, gradeItem, gradeOf, newItemMemory, summarizeItems } from '../itemMemory';
import type { ItemMemory, MissionProgress } from '../missionTypes';

const store = vi.hoisted(() => ({ items: [] as unknown[], progress: [] as unknown[], stats: undefined as unknown }));
vi.mock('@/lib/db', () => ({
  db: {
    itemMemory: { toArray: () => Promise.resolve(store.items) },
    missionProgress: { toArray: () => Promise.resolve(store.progress) },
    userStats: { get: () => Promise.resolve(store.stats) },
  },
}));

const DAY = 24 * 60 * 60 * 1000;
const now = new Date(2026, 11, 31, 9, 0);
const item = (id: string) => {
  const found = COURSE_ITEMS.get(id);
  if (!found) throw new Error(`Missing item ${id}`);
  return found;
};
const row = (id: string, changes: Partial<ItemMemory> = {}): ItemMemory => ({
  ...newItemMemory(item(id), now),
  ...changes,
});

describe('grading one item', () => {
  it('turns the first attempt into a grade', () => {
    expect(gradeOf(true, false)).toBe('good');
    expect(gradeOf(true, true)).toBe('hard');
    expect(gradeOf(false, false)).toBe('again');
    expect(gradeOf(false, true)).toBe('again');
  });

  it('schedules a new item by how well it was answered', () => {
    const fresh = row('sym:ก');
    const good = gradeItem(fresh, 'good', now);
    const hard = gradeItem(fresh, 'hard', now);
    const again = gradeItem(fresh, 'again', now);
    expect(good).toMatchObject({
      status: 'review',
      interval: 1,
      repetitions: 1,
      lastResult: 'good',
      lastSeen: now.getTime(),
    });
    expect(good.due).toBe(now.getTime() + DAY);
    expect(hard).toMatchObject({ status: 'learning', interval: 0, lastResult: 'hard' });
    expect(hard.due).toBeGreaterThan(now.getTime());
    expect(hard.due).toBeLessThanOrEqual(now.getTime() + DAY);
    expect(again).toMatchObject({ status: 'learning', lastResult: 'again' });
    expect(again.due).toBe(now.getTime() + DAY);
  });

  it('grows a known item with SM-2 and drops it back after a miss', () => {
    const reviewing = row('sym:ก', { status: 'review', interval: 4, repetitions: 2, due: now.getTime() - DAY });
    expect(gradeItem(reviewing, 'good', now)).toMatchObject({ interval: 10, repetitions: 3, easeFactor: 250 });
    expect(gradeItem(reviewing, 'again', now)).toMatchObject({
      status: 'relearning',
      interval: 1,
      lapses: 1,
      easeFactor: 230,
    });
  });

  it('does not push an item further out when it is answered again before it is due', () => {
    const later = row('sym:ก', { status: 'review', interval: 3, repetitions: 2, due: now.getTime() + 2 * DAY });
    expect(gradeItem(later, 'good', now)).toEqual({ ...later, lastSeen: now.getTime(), lastResult: 'good' });
    expect(gradeItem(later, 'again', now)).toMatchObject({ status: 'relearning', lapses: 1 });
  });
});

describe('due items and summary', () => {
  it('lists items due by the end of today, most overdue first', () => {
    const rows = [
      row('sym:ก', { due: now.getTime() - DAY }),
      row('sym:ม', { due: now.getTime() - 3 * DAY }),
      row('sym:น', { due: new Date(2026, 11, 31, 23, 0).getTime() }),
      row('sym:ด', { due: new Date(2027, 0, 1, 0, 30).getTime() }),
      { ...row('sym:ก'), id: 'sym:gone' },
    ];
    expect(dueItemsFrom(rows, now).map(r => r.id)).toEqual(['sym:ม', 'sym:ก', 'sym:น']);
    expect(dueItemsFrom(rows, now, 2).map(r => r.id)).toEqual(['sym:ม', 'sym:ก']);
  });

  it('counts each kind against the whole course', () => {
    const rows = [
      row('sym:ก', { status: 'review', interval: 8, due: now.getTime() + 8 * DAY }),
      row('sym:ม', { status: 'review', interval: 3, due: now.getTime() - DAY }),
      row('phr:ใช่', { status: 'learning', due: now.getTime() }),
    ];
    const summary = summarizeItems(rows, now);
    expect(summary.consonant).toEqual({ total: 44, introduced: 2, learning: 1, known: 1, due: 1 });
    expect(summary.phrase).toMatchObject({ introduced: 1, learning: 1, known: 0, due: 1 });
    expect(summary.tone).toEqual({ total: 4, introduced: 0, learning: 0, known: 0, due: 0 });
  });
});

describe("today's plan", () => {
  beforeEach(() => {
    store.items = [];
    store.progress = [];
    store.stats = undefined;
  });

  it('counts due items and points at the first unfinished course day', async () => {
    store.items = [row('sym:ก', { due: now.getTime() - DAY }), row('sym:ม', { due: now.getTime() + 2 * DAY })];
    store.progress = [{ id: COURSE_DAYS[0].id, lastCompletedAt: 1 }, { id: COURSE_DAYS[1].id }] as MissionProgress[];
    expect(await getTodayPlan(now)).toEqual({ date: '2026-12-31', dueCount: 1, nextCourseDay: COURSE_DAYS[1] });
  });

  it('has no next day once the chosen plan is finished', async () => {
    store.stats = { courseDuration: 30 };
    store.progress = COURSE_DAYS.slice(0, 30).map(day => ({ id: day.id, lastCompletedAt: 1 }));
    expect(await getTodayPlan(now)).toMatchObject({ nextCourseDay: null });
  });
});
