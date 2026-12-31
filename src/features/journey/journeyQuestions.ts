import { COURSE_ITEMS } from '@/features/guidedStudy/courseItems';
import { clashes, shortMeaning, shuffled } from '@/features/guidedStudy/courseMissions';
import { phraseItemId } from '@/features/guidedStudy/itemIds';
import { gradeOf } from '@/features/guidedStudy/itemMemory';
import type { ItemGrade, Phrase } from '@/features/guidedStudy/missionTypes';
import { NUMBER_VALUES, type Chore, type QuestionSpec } from './journeyContent';

export interface ChoreOption {
  id: string;
  label: string;
  thai?: string;
}

export interface ChoreQuestion {
  id: string;
  prompt: string;
  cue?: Phrase;
  options: ChoreOption[];
  answer: string;
  items: string[];
}

export interface ChoreRun {
  index: number;
  hinted: boolean;
  tried: string[];
  solved: boolean;
  graded: string[];
}

export interface PendingGrade {
  items: string[];
  grade: ItemGrade;
}

type Known = Phrase & { day: number };

export function phraseOf(thai: string): Known | undefined {
  const item = COURSE_ITEMS.get(phraseItemId(thai));
  return item?.kind === 'phrase' ? { ...item.phrase, day: item.introducedDay } : undefined;
}

export function phrasePool(completed: ReadonlySet<number>): Known[] {
  return [...COURSE_ITEMS.values()].flatMap(item =>
    item.kind === 'phrase' && completed.has(item.introducedDay) ? [{ ...item.phrase, day: item.introducedDay }] : [],
  );
}

function withOptions(
  base: Omit<ChoreQuestion, 'options' | 'answer'>,
  correct: ChoreOption,
  distractors: ChoreOption[],
): ChoreQuestion {
  const options = [correct, ...distractors].map((option, i) => ({ ...option, id: `${base.id}-${String(i)}` }));
  return {
    ...base,
    options: shuffled(options, option => option.label, `${base.id}-order`),
    answer: `${base.id}-0`,
  };
}

function candidates(pool: Known[], near: string[] | undefined, seed: string): Known[] {
  const preferred = shuffled(
    pool.filter(phrase => near?.includes(phrase.thai)),
    phrase => phrase.thai,
    seed,
  );
  const rest = shuffled(
    pool.filter(phrase => !near?.includes(phrase.thai)),
    phrase => phrase.thai,
    seed,
  );
  return [...preferred, ...rest];
}

function meaningQuestion(id: string, spec: Extract<QuestionSpec, { kind: 'meaning' }>, pool: Known[]) {
  const target = phraseOf(spec.thai);
  if (!target) return null;
  const correct = shortMeaning(target.en);
  const seen = new Set([correct.toLowerCase()]);
  const distractors = candidates(pool, spec.near, id)
    .filter(phrase => {
      const label = shortMeaning(phrase.en).toLowerCase();
      if (seen.has(label) || clashes(phrase, target)) return false;
      seen.add(label);
      return true;
    })
    .slice(0, 2)
    .map(phrase => ({ id: '', label: shortMeaning(phrase.en) }));
  return withOptions(
    { id, prompt: spec.prompt, cue: target, items: [phraseItemId(target.thai)] },
    { id: '', label: correct },
    distractors,
  );
}

function replyQuestion(id: string, spec: Extract<QuestionSpec, { kind: 'reply' }>, pool: Known[]) {
  const target = phraseOf(spec.thai);
  const cue = spec.cue === undefined ? undefined : phraseOf(spec.cue);
  if (!target || (spec.cue !== undefined && !cue)) return null;
  const seen = new Set([target.thai]);
  const distractors = candidates(pool, spec.near, id)
    .filter(phrase => {
      if (seen.has(phrase.thai) || clashes(phrase, target) || (cue && cue.thai !== target.thai && clashes(phrase, cue)))
        return false;
      seen.add(phrase.thai);
      return true;
    })
    .slice(0, 2)
    .map(phrase => ({ id: '', label: phrase.rom, thai: phrase.thai }));
  const items = [...new Set([...(cue ? [phraseItemId(cue.thai)] : []), phraseItemId(target.thai)])];
  return withOptions(
    { id, prompt: spec.prompt, cue, items },
    { id: '', label: target.rom, thai: target.thai },
    distractors,
  );
}

function bahtLabel(value: number): string {
  return `${value.toLocaleString('en-US')} baht`;
}

function numberQuestion(
  id: string,
  spec: Extract<QuestionSpec, { kind: 'number' }>,
  completed: ReadonlySet<number>,
  used: Set<string>,
) {
  const open = (thai: string) => {
    const phrase = phraseOf(thai);
    return phrase !== undefined && completed.has(phrase.day) && NUMBER_VALUES.has(thai);
  };
  const choices = spec.from.filter(open);
  const fresh = choices.filter(thai => !used.has(thai));
  const pickFrom = shuffled(fresh.length > 0 ? fresh : choices, thai => thai, id);
  const thai = pickFrom.at(0);
  const target = thai === undefined ? undefined : phraseOf(thai);
  const value = thai === undefined ? undefined : NUMBER_VALUES.get(thai);
  if (!thai || !target || value === undefined) return null;
  used.add(thai);
  const others = [...NUMBER_VALUES].filter(([, amount]) => amount !== value);
  const distractors = [
    ...shuffled(
      others.filter(([other]) => open(other)),
      ([other]) => other,
      id,
    ),
    ...shuffled(
      others.filter(([other]) => !open(other)),
      ([other]) => other,
      id,
    ),
  ]
    .slice(0, 2)
    .map(([, amount]) => ({ id: '', label: bahtLabel(amount) }));
  return withOptions(
    { id, prompt: spec.prompt, cue: target, items: [phraseItemId(thai)] },
    { id: '', label: bahtLabel(value) },
    distractors,
  );
}

export function buildQuestions(chore: Chore, completed: ReadonlySet<number>, seed: string): ChoreQuestion[] {
  const pool = phrasePool(completed);
  const used = new Set<string>();
  return chore.questions.flatMap((spec, i) => {
    const id = `${chore.id}-${seed}-${String(i + 1)}`;
    const question =
      spec.kind === 'meaning'
        ? meaningQuestion(id, spec, pool)
        : spec.kind === 'reply'
          ? replyQuestion(id, spec, pool)
          : numberQuestion(id, spec, completed, used);
    const taught = question?.items.every(item => {
      const day = COURSE_ITEMS.get(item)?.introducedDay;
      return day !== undefined && completed.has(day);
    });
    return question && taught ? [question] : [];
  });
}

export function startRun(): ChoreRun {
  return { index: 0, hinted: false, tried: [], solved: false, graded: [] };
}

export function takeHint(run: ChoreRun): ChoreRun {
  return run.solved ? run : { ...run, hinted: true };
}

export function answerQuestion(
  run: ChoreRun,
  question: ChoreQuestion,
  optionId: string,
): { run: ChoreRun; grade: PendingGrade | null } {
  if (run.solved || run.tried.includes(optionId)) return { run, grade: null };
  const correct = optionId === question.answer;
  const first = run.tried.length === 0;
  const items = first ? question.items.filter(id => COURSE_ITEMS.has(id) && !run.graded.includes(id)) : [];
  return {
    run: { ...run, tried: [...run.tried, optionId], solved: correct, graded: [...run.graded, ...items] },
    grade: items.length > 0 ? { items, grade: gradeOf(correct, run.hinted) } : null,
  };
}

export function nextQuestion(run: ChoreRun): ChoreRun {
  return run.solved ? { ...run, index: run.index + 1, hinted: false, tried: [], solved: false } : run;
}
