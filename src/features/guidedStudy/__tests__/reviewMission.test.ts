import { describe, expect, it } from 'vitest';
import { COURSE_ITEMS } from '../courseItems';
import { createRun, matchesMission } from '../missionEngine';
import { transitionProgress } from '../missionRepository';
import { buildReviewMission, reviewLabel } from '../reviewMission';
import type { MissionProgress } from '../missionTypes';

const now = new Date(2026, 11, 31, 9, 0);
const due = ['sym:ม', 'sym:–่', 'sym:หม หน หล หว', 'phr:ใช่', 'rule:d02-1', 'sym:๑'].map(id => ({ id }));

describe('review mission', () => {
  it('names the batch the player will actually run', () => {
    expect(reviewLabel(25)).toBe('Review 20 of 25');
    expect(reviewLabel(1)).toBe('Review 1 item');
  });

  it('asks one exercise per due item, tagged with that item', () => {
    const mission = buildReviewMission(due, now);
    expect(mission).toMatchObject({ id: 'review-2026-12-31', title: 'Review' });
    expect(mission?.exercises.map(exercise => exercise.items)).toEqual(due.map(item => [item.id]));
    expect(new Set(mission?.exercises.map(exercise => exercise.id)).size).toBe(due.length);
    expect(mission?.exercises.find(exercise => exercise.items?.includes('sym:–่'))).toMatchObject({
      kind: 'recall',
      cue: '–่',
    });
  });

  it('builds the same mission again for the same items', () => {
    expect(buildReviewMission(due, now)).toEqual(buildReviewMission(due, now));
  });

  it('can be played to the end by the lesson engine', () => {
    const mission = buildReviewMission(
      [...COURSE_ITEMS.keys()].slice(0, 40).map(id => ({ id })),
      now,
    );
    if (!mission) throw new Error('Review mission missing');
    let progress: MissionProgress = {
      id: 'review',
      missionId: mission.id,
      run: createRun(mission),
      updatedAt: 0,
      completedRuns: 0,
      bestIndependent: 0,
    };
    for (const exercise of mission.exercises) {
      expect(exercise.answer.every(id => exercise.options.some(option => option.id === id))).toBe(true);
      progress = transitionProgress(mission, progress, { type: 'answer', selected: exercise.answer });
      progress = transitionProgress(mission, progress, { type: 'continue' });
      expect(matchesMission(mission, progress.run)).toBe(true);
    }
    expect(progress).toMatchObject({ completedRuns: 1, run: { completed: true } });
  });

  it('has nothing to build without known due items', () => {
    expect(buildReviewMission([], now)).toBeNull();
    expect(buildReviewMission([{ id: 'sym:gone' }], now)).toBeNull();
  });
});
