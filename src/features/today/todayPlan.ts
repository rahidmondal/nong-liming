import { localDateKey } from '@/lib/local-date';
import type { CourseDay } from '@/features/guidedStudy/coursePlan';
import { completedOn, dayStatus, nextDayOf, type DayStatus } from '@/features/guidedStudy/courseProgress';
import { isReviewRun } from '@/features/guidedStudy/itemIds';
import type { MissionProgress } from '@/features/guidedStudy/missionTypes';

export type TodayStep =
  | { kind: 'review'; count: number }
  | { kind: 'lesson'; day: CourseDay; status: Exclude<DayStatus, 'done'> }
  | { kind: 'done'; lessons: CourseDay[]; reviewed: boolean; tomorrow: CourseDay | null };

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
  if (dueCount > 0) return { kind: 'review', count: dueCount };
  const today = localDateKey(now);
  const lessons = days.filter(day => progress.some(row => row.id === day.id && completedOn(row, today)));
  const reviewed = progress.some(row => isReviewRun(row.id) && completedOn(row, today));
  const next = nextDayOf(days, progress);
  if (next) {
    const status = dayStatus(next, progress);
    if (status !== 'done' && (lessons.length === 0 || status !== 'start')) return { kind: 'lesson', day: next, status };
  }
  return { kind: 'done', lessons, reviewed, tomorrow: next };
}
