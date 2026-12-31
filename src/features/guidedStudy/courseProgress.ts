import { localDateKey } from '@/lib/local-date';
import type { CourseDay } from './coursePlan';
import { isReviewRun } from './itemIds';
import type { MissionProgress } from './missionTypes';

export type DayStatus = 'done' | 'retry' | 'continue' | 'start';

export function dayStatus(day: CourseDay, progress: MissionProgress[]): DayStatus {
  const row = progress.find(item => item.id === day.id);
  if (row?.lastCompletedAt) return 'done';
  if (row?.run.completed) return 'retry';
  if (row?.run.started) return 'continue';
  return 'start';
}

export function nextDayOf(days: CourseDay[], progress: MissionProgress[]): CourseDay | null {
  return days.find(day => dayStatus(day, progress) !== 'done') ?? null;
}

export function lessonAction(day: CourseDay, status: DayStatus): string {
  if (status === 'retry') return `Retry Day ${String(day.day)}`;
  if (status === 'continue') return `Continue Day ${String(day.day)}`;
  return `Day ${String(day.day)}: ${day.title}`;
}

export function completedOn(row: MissionProgress, date: string): boolean {
  return row.lastCompletedAt !== undefined && localDateKey(new Date(row.lastCompletedAt)) === date;
}

export function courseRows(progress: MissionProgress[]): MissionProgress[] {
  return progress.filter(row => !isReviewRun(row.id));
}
