import { beforeEach, describe, expect, it, vi } from 'vitest';
import { earnsOffering, saveMissionAction, transitionProgress } from '../missionRepository';
import { getDayMission } from '../courseMissions';
import { COURSE_DAYS } from '../coursePlan';
import { createRun } from '../missionEngine';
import { MISSIONS } from '../missionData';
import type { MissionProgress } from '../missionTypes';

const store = vi.hoisted(() => new Map<string, unknown>());
vi.mock('@/lib/db', () => ({
  db: {
    missionProgress: {
      get: (id: string) => Promise.resolve(store.get(id)),
      put: (row: { id: string }) => Promise.resolve(store.set(row.id, row)),
    },
    transaction: (_mode: string, _table: unknown, action: () => Promise<unknown>) => action(),
  },
}));

describe('one lesson open in two tabs', () => {
  const mission = MISSIONS[0];
  beforeEach(() => {
    store.clear();
  });

  it('ignores an answer from a tab that shows an older question', async () => {
    const opened = await saveMissionAction('day', mission, { type: 'open' });
    const oldTab = opened.progress.updatedAt;
    const { answer } = mission.exercises[0];
    const answered = await saveMissionAction('day', mission, { type: 'answer', selected: answer }, oldTab);
    const moved = await saveMissionAction('day', mission, { type: 'continue' }, answered.progress.updatedAt);
    const late = await saveMissionAction('day', mission, { type: 'answer', selected: ['yes'] }, oldTab);
    expect(moved).toMatchObject({ stale: false, progress: { run: { index: 1 } } });
    expect(late).toEqual({ stale: true, progress: moved.progress });
    expect(store.get('day')).toEqual(moved.progress);
  });

  it('lets a tab carry on after its saved lesson was cleared', async () => {
    const { progress } = await saveMissionAction('day', mission, { type: 'open' });
    store.clear();
    const cleared = await saveMissionAction('day', mission, { type: 'hint' }, progress.updatedAt - 1);
    const next = await saveMissionAction('day', mission, { type: 'start' }, cleared.progress.updatedAt);
    expect(cleared.stale).toBe(true);
    expect(next).toMatchObject({ stale: false, progress: { run: { started: true } } });
  });
});

describe('saved lesson progress', () => {
  const mission = MISSIONS[0];
  const fresh = (): MissionProgress => ({
    id: 'lesson-first-words',
    missionId: mission.id,
    run: createRun(mission),
    updatedAt: 0,
    completedRuns: 0,
    bestIndependent: 0,
  });

  it('keeps a completed result when replaying and cannot count completion twice', () => {
    let progress = fresh();
    for (const exercise of mission.exercises) {
      progress = transitionProgress(mission, progress, { type: 'answer', selected: exercise.answer });
      progress = transitionProgress(mission, progress, { type: 'continue' });
    }
    expect(progress.completedRuns).toBe(1);
    expect(progress.lastIndependent).toBe(mission.exercises.length);
    progress = transitionProgress(mission, progress, { type: 'continue' });
    expect(progress.completedRuns).toBe(1);
    progress = transitionProgress(mission, progress, { type: 'restart' });
    expect(progress.run.started).toBe(false);
    expect(progress.lastCompletedAt).toBeGreaterThan(0);
    expect(progress.lastIndependent).toBe(mission.exercises.length);
  });

  it('records each local day with a graded answer once, and the first completion only once', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 30, 23, 50) });
    try {
      let progress = transitionProgress(mission, fresh(), { type: 'answer', selected: mission.exercises[0].answer });
      progress = transitionProgress(mission, progress, { type: 'continue' });
      vi.setSystemTime(new Date(2026, 11, 31, 0, 10));
      for (const exercise of mission.exercises.slice(1)) {
        progress = transitionProgress(mission, progress, { type: 'answer', selected: exercise.answer });
        progress = transitionProgress(mission, progress, { type: 'continue' });
      }
      expect(progress.studyDays).toEqual(['2026-12-30', '2026-12-31']);
      const first = progress.firstCompletedAt;
      expect(first).toBe(new Date(2026, 11, 31, 0, 10).getTime());
      vi.setSystemTime(new Date(2027, 0, 2, 9));
      progress = transitionProgress(mission, progress, { type: 'restart' });
      for (const exercise of mission.exercises) {
        progress = transitionProgress(mission, progress, { type: 'answer', selected: exercise.answer });
        progress = transitionProgress(mission, progress, { type: 'continue' });
      }
      expect(progress.completedRuns).toBe(2);
      expect(progress.firstCompletedAt).toBe(first);
      expect(progress.studyDays).toEqual(['2026-12-30', '2026-12-31', '2027-01-02']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('preserves a hinted attempt and its feedback through serialization and reopening', () => {
    let progress = transitionProgress(mission, fresh(), { type: 'hint' });
    progress = transitionProgress(mission, progress, { type: 'answer', selected: ['m'] });
    const restored = JSON.parse(JSON.stringify(progress)) as MissionProgress;
    const reopened = transitionProgress(mission, restored, { type: 'open' });
    expect(reopened.run.feedback).toMatchObject({ correct: true, usedHint: true });
    expect(reopened.completedRuns).toBe(0);
  });
});

describe('offerings from the course', () => {
  const row = (completedRuns: number): MissionProgress => ({
    id: 'day',
    missionId: 'day',
    run: createRun(MISSIONS[0]),
    updatedAt: 0,
    completedRuns,
    bestIndependent: 0,
  });

  it('earns one on the first pass of a review or checkpoint day only', () => {
    const review = getDayMission(COURSE_DAYS[4]);
    const checkpoint = getDayMission(COURSE_DAYS[29]);
    const lesson = getDayMission(COURSE_DAYS[3]);
    expect(earnsOffering(review, row(0), row(1))).toBe(true);
    expect(earnsOffering(checkpoint, row(0), row(1))).toBe(true);
    expect(earnsOffering(review, row(1), row(2))).toBe(false);
    expect(earnsOffering(checkpoint, row(0), row(0))).toBe(false);
    expect(earnsOffering(lesson, row(0), row(1))).toBe(false);
  });
});
