import {
  meaningQuestion,
  readQuestion,
  recall,
  sayQuestion,
  seedOf,
  symbolKind,
  symbolQuestion,
} from './courseMissions';
import { COURSE_ITEMS, type CourseItem } from './courseItems';
import { getDueItems } from './itemMemory';
import { reviewMissionId } from './itemIds';
import type { Exercise, ItemMemory, Mission } from './missionTypes';

export { reviewMissionId };

export const REVIEW_LIMIT = 20;

export function reviewLabel(due: number): string {
  if (due > REVIEW_LIMIT) return `Review ${String(REVIEW_LIMIT)} of ${String(due)}`;
  return `Review ${String(due)} ${due === 1 ? 'item' : 'items'}`;
}

function reviewExercise(item: CourseItem, today: number): Exercise[] {
  const id = `rv-${item.id}`;
  if (item.kind === 'rule')
    return [
      recall({
        id,
        prompt: item.question,
        reveal: { meaning: item.answer },
        hint: 'This comes from an earlier lesson. Say what you remember, then check.',
        explanation: '',
        skill: 'rules',
        items: [item.id],
      }),
    ];
  if (item.kind === 'phrase') {
    const phrase = { ...item.phrase, day: item.introducedDay };
    if (item.readDay !== undefined && item.readDay <= today) return [readQuestion(id, phrase, today)];
    return [seedOf(id) % 2 === 0 ? meaningQuestion(id, phrase, today, 'listen') : sayQuestion(id, phrase, today)];
  }
  if (symbolKind(item.symbol)) return symbolQuestion(id, item.symbol, today);
  return [
    recall({
      id,
      prompt: 'What does this sign tell you?',
      cue: item.symbol.thai,
      reveal: { thai: item.symbol.thai, romanization: item.symbol.name, meaning: item.symbol.sound },
      hint: item.symbol.tip,
      explanation: '',
      skill: 'letters',
      items: [item.id],
    }),
  ];
}

export function buildReviewMission(dueItems: Pick<ItemMemory, 'id'>[], now = new Date()): Mission | null {
  const items = dueItems.flatMap(row => COURSE_ITEMS.get(row.id) ?? []);
  if (items.length === 0) return null;
  const today = Math.max(...items.map(item => item.introducedDay));
  const exercises = items.flatMap(item => reviewExercise(item, today));
  return {
    id: reviewMissionId(now),
    title: 'Review',
    subtitle: `${String(exercises.length)} to review`,
    track: 'tones',
    emoji: '',
    minutes: Math.max(1, Math.ceil(exercises.length / 2)),
    outcome: 'Bring back what is due today.',
    introduction: '',
    notes: [],
    exercises,
  };
}

export async function loadReviewMission(now = new Date(), limit = REVIEW_LIMIT): Promise<Mission | null> {
  return buildReviewMission(await getDueItems(now, limit), now);
}
