import { db } from '@/lib/db';
import {
  advanceRun,
  answerExercise,
  createRun,
  matchesMission,
  passResults,
  revealHint,
  summarizeRun,
} from './missionEngine';
import { gradeOf, introduceDayItems, recordItemGrades } from './itemMemory';
import type { Mission, MissionProgress } from './missionTypes';

export type MissionAction =
  | { type: 'open' | 'start' | 'hint' | 'continue' | 'restart' }
  | { type: 'answer'; selected: string[] };

export function transitionProgress(mission: Mission, current: MissionProgress, action: MissionAction): MissionProgress {
  let run = current.run;
  switch (action.type) {
    case 'start':
      run = { ...run, started: true };
      break;
    case 'hint':
      run = revealHint(run);
      break;
    case 'answer':
      run = answerExercise(mission, run, action.selected);
      break;
    case 'continue':
      run = advanceRun(mission, run);
      break;
    case 'restart':
      run = createRun(mission);
      break;
    case 'open':
      return current;
  }
  const justCompleted =
    !current.run.completed && run.completed && passResults(mission, run).every(result => result.passed);
  return {
    ...current,
    run,
    updatedAt: Math.max(Date.now(), current.updatedAt + 1),
    completedRuns: current.completedRuns + (justCompleted ? 1 : 0),
    bestIndependent: justCompleted
      ? Math.max(current.bestIndependent, summarizeRun(run).independent)
      : current.bestIndependent,
    lastCompletedAt: justCompleted ? Date.now() : current.lastCompletedAt,
    lastIndependent: justCompleted ? summarizeRun(run).independent : current.lastIndependent,
  };
}

async function rememberItems(mission: Mission, before: MissionProgress, after: MissionProgress): Promise<void> {
  const now = new Date();
  const attempt = after.run.attempts.at(-1);
  if (attempt && after.run.attempts.length > before.run.attempts.length) {
    const itemsOf = (id: string) => mission.exercises.find(exercise => exercise.id === id)?.items ?? [];
    const graded = new Set(before.run.attempts.flatMap(earlier => itemsOf(earlier.exerciseId)));
    const items = itemsOf(attempt.exerciseId).filter(item => !graded.has(item));
    if (items.length > 0) await recordItemGrades(items, gradeOf(attempt.correct, attempt.usedHint), now);
  }
  if (mission.course && after.lastCompletedAt !== before.lastCompletedAt)
    await introduceDayItems(mission.course.day, now);
}

export interface SavedAction {
  progress: MissionProgress;
  stale: boolean;
}

export async function saveMissionAction(
  id: string,
  mission: Mission,
  action: MissionAction,
  shownAt?: number,
): Promise<SavedAction> {
  return db.transaction('rw', [db.missionProgress, db.itemMemory], async () => {
    const existing = await db.missionProgress.get(id);
    const saved: MissionProgress = existing ?? {
      id,
      missionId: mission.id,
      run: createRun(mission),
      updatedAt: Date.now(),
      completedRuns: 0,
      bestIndependent: 0,
    };
    const current = matchesMission(mission, saved.run) ? saved : { ...saved, run: createRun(mission) };
    const stale = shownAt !== undefined && shownAt !== current.updatedAt;
    const progress = stale ? current : transitionProgress(mission, current, action);
    await db.missionProgress.put(progress);
    if (!stale) await rememberItems(mission, current, progress);
    return { progress, stale };
  });
}
