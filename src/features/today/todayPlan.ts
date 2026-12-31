import { localDateKey } from '@/lib/local-date';
import type { CourseDay } from '@/features/guidedStudy/coursePlan';
import { completedOn, dayStatus, nextDayOf, type DayStatus } from '@/features/guidedStudy/courseProgress';
import { isReviewRun } from '@/features/guidedStudy/itemIds';
import type { MissionProgress } from '@/features/guidedStudy/missionTypes';

export type TodayStep =
  | { kind: 'review'; due: number }
  | { kind: 'lesson'; day: CourseDay; status: Exclude<DayStatus, 'done'>; moreDue: number }
  | { kind: 'done'; lessons: CourseDay[]; reviewed: boolean; moreDue: number; tomorrow: CourseDay | null };

function firstCompletedOn(row: MissionProgress, date: string): boolean {
  return row.firstCompletedAt !== undefined && localDateKey(new Date(row.firstCompletedAt)) === date;
}

export function planToday({
  days,
  progress,
  dueCount,
  now = new Date(),
}: {
  days: CourseDay[];
  progress: MissionProgress[];
  dueCount: number;
  now?: Date;
}): TodayStep {
  const today = localDateKey(now);
  const reviewed = progress.some(row => isReviewRun(row.id) && completedOn(row, today));
  if (dueCount > 0 && !reviewed) return { kind: 'review', due: dueCount };
  const lessons = days.filter(day => progress.some(row => row.id === day.id && firstCompletedOn(row, today)));
  const next = nextDayOf(days, progress);
  if (next) {
    const status = dayStatus(next, progress);
    if (status !== 'done' && (lessons.length === 0 || status !== 'start'))
      return { kind: 'lesson', day: next, status, moreDue: dueCount };
  }
  return { kind: 'done', lessons, reviewed, moreDue: dueCount, tomorrow: next };
}
