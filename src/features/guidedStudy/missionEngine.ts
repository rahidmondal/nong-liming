import type { Mission, MissionRun } from './missionTypes';

export function createRun(_mission: Mission): MissionRun {
  return { index: 0, started: false, completed: false, hintUsed: false, feedback: null, attempts: [] };
}

export function revealHint(run: MissionRun): MissionRun {
  return run.completed || run.feedback ? run : { ...run, hintUsed: true };
}

export function answerExercise(mission: Mission, run: MissionRun, selected: string[]): MissionRun {
  if (run.completed || run.feedback) return run;
  const exercise = mission.exercises.at(run.index);
  if (!exercise || selected.length === 0 || new Set(selected).size !== selected.length) return run;
  if (selected.some(id => !exercise.options.some(option => option.id === id))) return run;
  const correct = selected.length === exercise.answer.length && selected.every((id, i) => id === exercise.answer[i]);
  const attempt = { exerciseId: exercise.id, selected, correct, usedHint: run.hintUsed, skill: exercise.skill };
  return { ...run, started: true, feedback: attempt, attempts: [...run.attempts, attempt] };
}

export function advanceRun(mission: Mission, run: MissionRun): MissionRun {
  if (run.completed || !run.feedback) return run;
  if (!run.feedback.correct) return { ...run, feedback: null, hintUsed: true };
  const completed = run.index + 1 >= mission.exercises.length;
  return { ...run, index: completed ? run.index : run.index + 1, completed, feedback: null, hintUsed: false };
}

export function summarizeRun(run: MissionRun) {
  const ids = [...new Set(run.attempts.map(attempt => attempt.exerciseId))];
  let independent = 0;
  let supported = 0;
  const practiceSkills = new Set<string>();
  for (const id of ids) {
    const attempts = run.attempts.filter(attempt => attempt.exerciseId === id);
    const first = attempts[0];
    if (first.correct && !first.usedHint) independent++;
    else {
      if (attempts.some(attempt => attempt.correct)) supported++;
      practiceSkills.add(first.skill);
    }
  }
  return { independent, supported, practiceSkills: [...practiceSkills] };
}

export function passResults(mission: Mission, run: MissionRun) {
  return (mission.passMarks ?? []).map(mark => {
    const ids = mission.exercises.filter(exercise => exercise.skill === mark.skill).map(exercise => exercise.id);
    const score = ids.filter(id => {
      const first = run.attempts.find(attempt => attempt.exerciseId === id);
      return first?.correct && !first.usedHint;
    }).length;
    return { ...mark, score, passed: score >= mark.needed };
  });
}

export function missedDays(mission: Mission, run: MissionRun): number[] {
  const days = mission.exercises
    .filter(exercise => {
      const first = run.attempts.find(attempt => attempt.exerciseId === exercise.id);
      return !first?.correct || first.usedHint;
    })
    .flatMap(exercise => exercise.fromDay ?? []);
  return [...new Set(days)].sort((a, b) => a - b);
}

export function matchesMission(mission: Mission, run: MissionRun): boolean {
  const { exercises } = mission;
  if (run.index >= exercises.length) return false;
  const position = new Map(exercises.map((exercise, i) => [exercise.id, i]));
  const solved = new Set<number>();
  for (const attempt of run.attempts) {
    const at = position.get(attempt.exerciseId);
    if (at === undefined || at > run.index) return false;
    const { options, answer } = exercises[at];
    if (attempt.selected.some(id => !options.some(option => option.id === id))) return false;
    const correct = attempt.selected.length === answer.length && attempt.selected.every((id, i) => id === answer[i]);
    if (correct !== attempt.correct) return false;
    if (correct) solved.add(at);
  }
  if (run.feedback && run.feedback.exerciseId !== exercises[run.index].id) return false;
  const expected = run.completed || run.feedback?.correct ? run.index + 1 : run.index;
  return solved.size === expected;
}
