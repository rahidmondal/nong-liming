import { describe, expect, it } from 'vitest';
import { COURSE_DAYS } from '@/features/guidedStudy/coursePlan';
import type { MissionProgress } from '@/features/guidedStudy/missionTypes';
import { planToday } from '../todayPlan';

const now = new Date(2026, 11, 31, 18, 0);
const yesterday = new Date(2026, 11, 30, 18, 0).getTime();
const days = COURSE_DAYS.slice(0, 45);

function row(day: number, overrides: Partial<MissionProgress> = {}): MissionProgress {
  return {
    id: COURSE_DAYS[day - 1].id,
    missionId: COURSE_DAYS[day - 1].missionId,
    run: { index: 0, started: true, completed: true, hintUsed: false, feedback: null, attempts: [] },
    updatedAt: yesterday,
    completedRuns: 1,
    bestIndependent: 0,
    lastCompletedAt: yesterday,
    ...overrides,
  };
}

describe('the Today plan', () => {
  it('puts due reviews first, even with a lesson waiting', () => {
    expect(planToday({ days, progress: [], dueCount: 4, now })).toEqual({ kind: 'review', due: 4 });
  });

  it('moves on to the lesson once a review run is done today, keeping the rest as more due', () => {
    const review = { ...row(1), id: 'review-2026-12-31', missionId: 'review-2026-12-31', lastCompletedAt: now.getTime() };
    expect(planToday({ days, progress: [row(1), review], dueCount: 5, now })).toMatchObject({
      kind: 'lesson',
      day: { day: 2 },
      moreDue: 5,
    });
    const lesson = row(2, { lastCompletedAt: now.getTime(), firstCompletedAt: now.getTime() });
    expect(planToday({ days, progress: [row(1), lesson, review], dueCount: 5, now })).toMatchObject({
      kind: 'done',
      reviewed: true,
      moreDue: 5,
    });
  });

  it('does not count replaying an earlier day as today’s lesson', () => {
    const replayed = row(1, { firstCompletedAt: yesterday, lastCompletedAt: now.getTime(), completedRuns: 2 });
    expect(planToday({ days, progress: [replayed], dueCount: 0, now })).toMatchObject({
      kind: 'lesson',
      day: { day: 2 },
      status: 'start',
    });
  });

  it('offers the next lesson once nothing is due', () => {
    expect(planToday({ days, progress: [row(1)], dueCount: 0, now })).toMatchObject({
      kind: 'lesson',
      day: { day: 2 },
      status: 'start',
    });
  });

  it('is done for today after a lesson, showing what was done and what is tomorrow', () => {
    const progress = [
      row(1),
      row(2, { lastCompletedAt: now.getTime(), firstCompletedAt: now.getTime() }),
      { ...row(1), id: 'review-2026-12-31', missionId: 'review-2026-12-31', lastCompletedAt: now.getTime() },
    ];
    expect(planToday({ days, progress, dueCount: 0, now })).toMatchObject({
      kind: 'done',
      lessons: [{ day: 2 }],
      reviewed: true,
      tomorrow: { day: 3 },
    });
  });

  it('carries on a started lesson and retries a failed checkpoint', () => {
    const started = row(2, { lastCompletedAt: undefined, run: { ...row(2).run, completed: false } });
    expect(planToday({ days, progress: [row(1), started], dueCount: 0, now })).toMatchObject({
      kind: 'lesson',
      status: 'continue',
    });
    const passed = days.slice(0, 29).map(day => row(day.day));
    const failed = row(30, { lastCompletedAt: undefined, completedRuns: 0 });
    expect(planToday({ days, progress: [...passed, failed], dueCount: 0, now })).toMatchObject({
      kind: 'lesson',
      day: { day: 30 },
      status: 'retry',
    });
  });

  it('shows the finished course when every day is done', () => {
    const progress = days.map(day => row(day.day));
    expect(planToday({ days, progress, dueCount: 0, now })).toMatchObject({ kind: 'done', tomorrow: null });
  });
});
