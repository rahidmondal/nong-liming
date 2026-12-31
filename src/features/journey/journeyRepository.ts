import { recordItemGrades } from '@/features/guidedStudy/itemMemory';
import { db } from '@/lib/db';
import { answerQuestion, type ChoreQuestion, type ChoreRun } from './journeyQuestions';
import { emptyJourney, JOURNEY_ID, type JourneyState } from './journeyTypes';

export async function changeJourney(
  change: (state: JourneyState) => JourneyState | null,
): Promise<JourneyState | null> {
  return db.transaction('rw', db.journey, async () => {
    const current = (await db.journey.get(JOURNEY_ID)) ?? emptyJourney();
    const next = change(current);
    if (!next) return null;
    const saved = { ...next, updatedAt: Math.max(Date.now(), current.updatedAt + 1) };
    await db.journey.put(saved);
    return saved;
  });
}

export async function answerChore(
  run: ChoreRun,
  question: ChoreQuestion,
  optionId: string,
  now = new Date(),
): Promise<{ run: ChoreRun; saved: boolean }> {
  const result = answerQuestion(run, question, optionId);
  if (!result.grade) return { run: result.run, saved: true };
  try {
    await recordItemGrades(result.grade.items, result.grade.grade, now);
    return { run: result.run, saved: true };
  } catch {
    return { run: result.run, saved: false };
  }
}
