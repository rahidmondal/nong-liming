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
  return db.transaction('rw', db.missionProgress, async () => {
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
    return { progress, stale };
  });
}
