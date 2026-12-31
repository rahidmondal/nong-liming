import { db } from '@/lib/db';
import { localDateKey } from '@/lib/local-date';
import { calculateNextReview, DEFAULT_SCHEDULING_CONFIG, RATING_MAP, type SchedulingConfig } from '@/lib/sm2';
import { DEFAULT_EASE_FACTOR } from '@/types/flashcard';
import { buildCoursePlan, type CourseDay } from './coursePlan';
import { COURSE_ITEMS, itemsIntroducedOn, type CourseItem } from './courseItems';
import { ITEM_KINDS, type ItemGrade, type ItemKind, type ItemMemory, type MissionProgress } from './missionTypes';

export const ITEM_SCHEDULING_CONFIG: SchedulingConfig = {
  ...DEFAULT_SCHEDULING_CONFIG,
  learningSteps: [1440],
  relearningSteps: [1440],
  intervalFuzzRange: 0,
};

export const KNOWN_INTERVAL_DAYS = 7;

export function gradeOf(correct: boolean, usedHint: boolean): ItemGrade {
  if (!correct) return 'again';
  return usedHint ? 'hard' : 'good';
}

export function isItemDue(memory: ItemMemory, now: Date): boolean {
  return localDateKey(new Date(memory.due)) <= localDateKey(now);
}

function startOfTomorrow(now: Date): number {
  const next = new Date(now);
  next.setDate(next.getDate() + 1);
  next.setHours(0, 0, 0, 0);
  return next.getTime();
}

export function newItemMemory(item: CourseItem, now: Date): ItemMemory {
  return {
    id: item.id,
    kind: item.kind,
    introducedDay: item.introducedDay,
    status: 'new',
    easeFactor: DEFAULT_EASE_FACTOR,
    interval: 0,
    repetitions: 0,
    lapses: 0,
    learningStep: 0,
    due: startOfTomorrow(now),
  };
}

export function gradeItem(memory: ItemMemory, grade: ItemGrade, now: Date): ItemMemory {
  const seen = { ...memory, lastSeen: now.getTime(), lastResult: grade };
  if (grade !== 'again' && memory.status !== 'new' && !isItemDue(memory, now)) return seen;
  const next = calculateNextReview(memory, RATING_MAP[grade], ITEM_SCHEDULING_CONFIG, now);
  return {
    ...seen,
    status: next.status,
    easeFactor: next.easeFactor,
    interval: next.interval,
    repetitions: next.repetitions,
    lapses: next.lapses,
    learningStep: next.learningStep,
    due: next.nextReview.getTime(),
  };
}

export async function recordItemGrades(itemIds: string[], grade: ItemGrade, now: Date): Promise<void> {
  const items = [...new Set(itemIds)].flatMap(id => COURSE_ITEMS.get(id) ?? []);
  if (items.length === 0) return;
  const existing = await db.itemMemory.bulkGet(items.map(item => item.id));
  await db.itemMemory.bulkPut(items.map((item, i) => gradeItem(existing[i] ?? newItemMemory(item, now), grade, now)));
}

export async function introduceDayItems(day: number, now: Date): Promise<void> {
  const items = itemsIntroducedOn(day);
  if (items.length === 0) return;
  const existing = await db.itemMemory.bulkGet(items.map(item => item.id));
  const fresh = items.filter((_, i) => !existing[i]).map(item => newItemMemory(item, now));
  if (fresh.length > 0) await db.itemMemory.bulkPut(fresh);
}

export function dueItemsFrom(rows: ItemMemory[], now: Date, limit = Infinity): ItemMemory[] {
  return rows
    .filter(row => COURSE_ITEMS.has(row.id) && isItemDue(row, now))
    .sort((a, b) => a.due - b.due || a.introducedDay - b.introducedDay || a.id.localeCompare(b.id))
    .slice(0, limit);
}

export interface ItemKindSummary {
  total: number;
  introduced: number;
  learning: number;
  known: number;
  due: number;
}

export function summarizeItems(rows: ItemMemory[], now: Date): Record<ItemKind, ItemKindSummary> {
  const summary = Object.fromEntries(
    ITEM_KINDS.map(kind => [kind, { total: 0, introduced: 0, learning: 0, known: 0, due: 0 }]),
  ) as Record<ItemKind, ItemKindSummary>;
  for (const item of COURSE_ITEMS.values()) summary[item.kind].total++;
  for (const row of rows) {
    const item = COURSE_ITEMS.get(row.id);
    if (!item) continue;
    const counts = summary[item.kind];
    counts.introduced++;
    if (row.status === 'review' && row.interval >= KNOWN_INTERVAL_DAYS) counts.known++;
    else counts.learning++;
    if (isItemDue(row, now)) counts.due++;
  }
  return summary;
}

export function nextCourseDay(days: CourseDay[], progress: MissionProgress[]): CourseDay | null {
  return days.find(day => !progress.some(row => row.id === day.id && row.lastCompletedAt)) ?? null;
}

export async function getDueItems(now = new Date(), limit = Infinity): Promise<ItemMemory[]> {
  return dueItemsFrom(await db.itemMemory.toArray(), now, limit);
}

export async function getItemSummary(now = new Date()): Promise<Record<ItemKind, ItemKindSummary>> {
  return summarizeItems(await db.itemMemory.toArray(), now);
}

export interface TodayPlan {
  date: string;
  dueCount: number;
  nextCourseDay: CourseDay | null;
}

export async function getTodayPlan(now = new Date()): Promise<TodayPlan> {
  const [rows, progress, stats] = await Promise.all([
    db.itemMemory.toArray(),
    db.missionProgress.toArray(),
    db.userStats.get(1),
  ]);
  return {
    date: localDateKey(now),
    dueCount: dueItemsFrom(rows, now).length,
    nextCourseDay: nextCourseDay(buildCoursePlan(stats?.courseDuration ?? 45), progress),
  };
}
