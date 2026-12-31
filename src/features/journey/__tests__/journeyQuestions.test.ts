import { beforeEach, describe, expect, it, vi } from 'vitest';
import { COURSE_ITEMS } from '@/features/guidedStudy/courseItems';
import { phraseItemId } from '@/features/guidedStudy/itemIds';
import { recordItemGrades } from '@/features/guidedStudy/itemMemory';
import { CHORES, NUMBER_VALUES, type Chore } from '../journeyContent';
import { buildQuestions, nextQuestion, startRun, takeHint, type ChoreQuestion } from '../journeyQuestions';
import { answerChore } from '../journeyRepository';

vi.mock('@/lib/db', () => ({ db: {} }));
vi.mock('@/features/guidedStudy/itemMemory', async importOriginal => ({
  ...(await importOriginal<typeof import('@/features/guidedStudy/itemMemory')>()),
  recordItemGrades: vi.fn().mockResolvedValue(undefined),
}));

function chore(id: string): Chore {
  const found = CHORES.find(entry => entry.id === id);
  if (!found) throw new Error(id);
  return found;
}

function dayOf(thai: string): number | undefined {
  return COURSE_ITEMS.get(phraseItemId(thai))?.introducedDay;
}

function wrongOption(question: ChoreQuestion): string {
  const option = question.options.find(entry => entry.id !== question.answer);
  if (!option) throw new Error('no wrong option');
  return option.id;
}

beforeEach(() => {
  vi.mocked(recordItemGrades).mockClear();
});

describe('question generation', () => {
  it('uses only items from completed course days', () => {
    for (const entry of CHORES) {
      const completed = new Set(
        Array.from({ length: entry.requiresDay }, (_, i) => i + 1).filter(
          day => day % 2 === 1 || day === entry.requiresDay,
        ),
      );
      const questions = buildQuestions(entry, completed, '2026-12-31');
      for (const question of questions) {
        expect(question.options.length).toBeGreaterThanOrEqual(2);
        for (const item of question.items) expect(completed).toContain(COURSE_ITEMS.get(item)?.introducedDay);
        for (const option of question.options) if (option.thai) expect(completed).toContain(dayOf(option.thai));
      }
    }
  });

  it('builds every question once all days up to the chore are done', () => {
    for (const entry of CHORES) {
      const completed = new Set(Array.from({ length: entry.requiresDay }, (_, i) => i + 1));
      expect(buildQuestions(entry, completed, '2026-12-31')).toHaveLength(entry.questions.length);
    }
  });

  it('drops a question whose word comes from a day not yet done', () => {
    const shirt = chore('yaowarat-shirt');
    const all = new Set(Array.from({ length: shirt.requiresDay }, (_, i) => i + 1));
    const skipped = new Set([...all].filter(day => day !== 25));
    const questions = buildQuestions(shirt, skipped, '2026-12-31');
    expect(questions.length).toBeLessThan(shirt.questions.length);
    for (const question of questions) for (const item of question.items) expect(COURSE_ITEMS.get(item)?.introducedDay).not.toBe(25);
  });

  it('draws prices only from numbers already learned', () => {
    const allowed = [...NUMBER_VALUES].filter(([thai]) => dayOf(thai) === 4).map(([, value]) => `${String(value)} baht`);
    const questions = buildQuestions(chore('market-change'), new Set([4]), '2026-12-31');
    expect(new Set(questions.map(question => question.cue?.thai)).size).toBe(2);
    for (const question of questions) for (const option of question.options) expect(allowed).toContain(option.label);
  });
});

describe('grading chore answers', () => {
  it('grades each tested item once, on the first attempt only', async () => {
    const [greet, thank] = buildQuestions(chore('airport-hello'), new Set([1]), '2026-12-31');
    const now = new Date(2026, 11, 31);

    let { run } = await answerChore(startRun(), greet, wrongOption(greet), now);
    ({ run } = await answerChore(run, greet, greet.answer, now));
    expect(recordItemGrades).toHaveBeenCalledOnce();
    expect(recordItemGrades).toHaveBeenCalledWith(greet.items, 'again', now);
    expect(greet.items).toEqual([phraseItemId('สวัสดีครับ / สวัสดีค่ะ')]);

    run = takeHint(nextQuestion(run));
    ({ run } = await answerChore(run, thank, thank.answer, now));
    expect(recordItemGrades).toHaveBeenCalledTimes(2);
    expect(recordItemGrades).toHaveBeenLastCalledWith([phraseItemId('ขอบคุณครับ / ขอบคุณค่ะ')], 'hard', now);
    expect(run.solved).toBe(true);
  });

  it('does not grade an item twice in one run', async () => {
    const [greet] = buildQuestions(chore('airport-hello'), new Set([1]), '2026-12-31');
    const first = await answerChore(startRun(), greet, greet.answer);
    await answerChore(nextQuestion(first.run), greet, greet.answer);
    expect(recordItemGrades).toHaveBeenCalledOnce();
  });
});
