import { describe, expect, it } from 'vitest';
import { COURSE_DAYS } from '@/features/guidedStudy/coursePlan';
import type { MissionProgress } from '@/features/guidedStudy/missionTypes';
import { milestoneToday, pickTodayMessage, planToday, type TodayStep } from '../todayPlan';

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

describe('Nong LiMing’s note on Today', () => {
  const steady = { current: 3, longest: 3 };
  const lesson: TodayStep = { kind: 'lesson', day: days[1], status: 'start', moreDue: 0 };
  const done: TodayStep = { kind: 'done', lessons: [], reviewed: false, moreDue: 0, tomorrow: days[2] };
  const pick = (step: TodayStep, extra: Partial<Parameters<typeof pickTodayMessage>[0]> = {}) =>
    pickTodayMessage({ step, streak: steady, milestone: null, tripStarted: true, jobs: 0, baht: 0, ...extra }).text;

  it('welcomes the learner back after a break before anything else', () => {
    const away = { current: 0, longest: 6 };
    expect(pick({ kind: 'review', due: 3 }, { streak: away, milestone: 15 })).toBe(
      'Welcome back! No rush, start with your reviews.',
    );
    expect(pick({ kind: 'review', due: 3 }, { streak: { current: 0, longest: 0 } })).toBe(
      '3 reviews are waiting. Let’s warm up first.',
    );
  });

  it('celebrates a review day finished today, then follows the step', () => {
    const progress = [row(14), row(15, { firstCompletedAt: now.getTime(), lastCompletedAt: now.getTime() })];
    expect(milestoneToday(days, progress, now)).toBe(15);
    expect(milestoneToday(days, [row(15, { firstCompletedAt: yesterday })], now)).toBeNull();
    expect(pick(done, { milestone: 15 })).toBe('Day 15 done. You can ask where things are and take a taxi now!');
    expect(pick(lesson)).toBe('Day 2 is ready when you are.');
    expect(pick({ ...lesson, status: 'retry' })).toBe('Day 2 again? Every try makes it stick.');
  });

  it('nudges toward the trip only once today’s study is done', () => {
    expect(pick(lesson, { jobs: 2, baht: 45 })).toBe('Day 2 is ready when you are.');
    expect(pick(done, { jobs: 2, baht: 45 })).toBe('You have 45 baht and 2 jobs waiting on your trip.');
    expect(pick(done)).toBe('Nice work today. Rest up, see you tomorrow!');
    expect(pick(done, { tripStarted: false, jobs: 2 })).toBe('Nice work today. Rest up, see you tomorrow!');
  });
});
