import { describe, expect, it } from 'vitest';
import { getDayMission } from '../courseMissions';
import { COURSE_DAYS } from '../coursePlan';
import { advanceRun, answerExercise, createRun, matchesMission } from '../missionEngine';
import { transitionProgress } from '../missionRepository';
import type { Mission, MissionProgress } from '../missionTypes';

const missions = COURSE_DAYS.map(getDayMission);
const lettersIn = (text: string) => text.match(/[\u0e01-\u0e5b]/g) ?? [];

function progressFor(mission: Mission): MissionProgress {
  return {
    id: 'day',
    missionId: mission.id,
    run: { ...createRun(mission), started: true },
    updatedAt: 0,
    completedRuns: 0,
    bestIndependent: 0,
  };
}

function finish(mission: Mission, missed: number): MissionProgress {
  let progress = progressFor(mission);
  for (const [i, exercise] of mission.exercises.entries()) {
    if (i < missed) progress = transitionProgress(mission, progress, { type: 'hint' });
    progress = transitionProgress(mission, progress, { type: 'answer', selected: exercise.answer });
    progress = transitionProgress(mission, progress, { type: 'continue' });
  }
  return progress;
}

describe('45-day course exercises', () => {
  it('only asks learners to read letters taught by that day', () => {
    const taught = new Set<string>();
    for (const mission of missions) {
      for (const symbol of mission.course?.symbols ?? []) lettersIn(symbol.thai).forEach(char => taught.add(char));
      for (const exercise of mission.exercises) {
        if (!exercise.cue) continue;
        expect(
          lettersIn(exercise.cue).filter(char => !taught.has(char)),
          `${exercise.id} ${exercise.cue}`,
        ).toEqual([]);
      }
    }
  });

  it('has unique, answerable exercises whose hint and prompt do not give the answer', () => {
    for (const mission of missions) {
      expect(mission.exercises.length).toBeGreaterThanOrEqual(8);
      expect(mission.exercises.length).toBeLessThanOrEqual(35);
      expect(new Set(mission.exercises.map(exercise => exercise.id)).size).toBe(mission.exercises.length);
      for (const exercise of mission.exercises) {
        const labels = exercise.options.map(option => option.label);
        expect(new Set(labels).size, exercise.id).toBe(labels.length);
        expect(labels, exercise.id).toHaveLength(exercise.kind === 'recall' ? 2 : 4);
        const answer = exercise.options.find(option => option.id === exercise.answer[0])?.label ?? '';
        expect(answer, exercise.id).not.toBe('');
        if (exercise.kind === 'choice') expect(exercise.hint, exercise.id).not.toBe(`It sounds like: ${answer}`);
      }
    }
  });

  it('spreads the right answer across all four positions', () => {
    const counts = [0, 0, 0, 0];
    const choices = missions.flatMap(mission => mission.exercises).filter(exercise => exercise.kind === 'choice');
    for (const exercise of choices) counts[exercise.options.findIndex(option => option.id === exercise.answer[0])]++;
    for (const count of counts) expect(count / choices.length).toBeGreaterThan(0.15);
    for (const count of counts) expect(count / choices.length).toBeLessThan(0.35);
  });

  it('completes a checkpoint only at the pass mark', () => {
    const checkpoint = missions[29];
    expect(finish(checkpoint, 3)).toMatchObject({ completedRuns: 1, run: { completed: true } });
    const failed = finish(checkpoint, 4);
    expect(failed).toMatchObject({ completedRuns: 0, run: { completed: true } });
    expect(failed.lastCompletedAt).toBeUndefined();
  });

  it('spots a saved run that no longer fits the lesson', () => {
    const [mission] = missions;
    const run = answerExercise(mission, createRun(mission), mission.exercises[0].answer);
    expect(matchesMission(mission, run)).toBe(true);
    expect(matchesMission(mission, advanceRun(mission, run))).toBe(true);
    expect(matchesMission(missions[1], run)).toBe(false);
    expect(matchesMission(mission, { ...createRun(mission), index: 3 })).toBe(false);
    const reordered = { ...mission, exercises: [...mission.exercises].reverse() };
    expect(matchesMission(reordered, run)).toBe(false);
  });
});
