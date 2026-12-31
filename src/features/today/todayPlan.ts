import { localDateKey } from '@/lib/local-date';
import { milestoneLine } from '@/features/liming/liMingLines';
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

export type TodayMessageKind = 'welcome-back' | 'milestone' | 'review' | 'lesson' | 'journey' | 'done';

export interface TodayMessage {
  kind: TodayMessageKind;
  text: string;
}

export function milestoneToday(days: CourseDay[], progress: MissionProgress[], now = new Date()): number | null {
  const today = localDateKey(now);
  const reached = days.filter(
    day => milestoneLine(day.day) && progress.some(row => row.id === day.id && firstCompletedOn(row, today)),
  );
  return reached.at(-1)?.day ?? null;
}

export function pickTodayMessage({
  step,
  streak,
  milestone,
  tripStarted,
  jobs,
  baht,
}: {
  step: TodayStep;
  streak: { current: number; longest: number } | null;
  milestone: number | null;
  tripStarted: boolean;
  jobs: number;
  baht: number;
}): TodayMessage {
  if (streak?.current === 0 && streak.longest > 0)
    return {
      kind: 'welcome-back',
      text:
        step.kind === 'review'
          ? 'Welcome back! No rush, start with your reviews.'
          : 'Welcome back! No rush, pick up where you left off.',
    };
  const line = milestone === null ? null : milestoneLine(milestone);
  if (line) return { kind: 'milestone', text: line };
  if (step.kind === 'review')
    return {
      kind: 'review',
      text: `${String(step.due)} ${step.due === 1 ? 'review is' : 'reviews are'} waiting. Let’s warm up first.`,
    };
  if (step.kind === 'lesson') {
    const day = String(step.day.day);
    const text =
      step.status === 'retry'
        ? `Day ${day} again? Every try makes it stick.`
        : step.status === 'continue'
          ? `You’re partway through Day ${day}. Let’s finish it.`
          : `Day ${day} is ready when you are.`;
    return { kind: 'lesson', text };
  }
  if (tripStarted && jobs > 0) {
    const waiting = jobs === 1 ? '1 job' : `${String(jobs)} jobs`;
    return {
      kind: 'journey',
      text:
        baht > 0
          ? `You have ${String(baht)} baht and ${waiting} waiting on your trip.`
          : `You have ${waiting} waiting on your trip.`,
    };
  }
  return {
    kind: 'done',
    text: step.tomorrow
      ? 'Nice work today. Rest up, see you tomorrow!'
      : 'You did it! Keep your Thai fresh with a few reviews.',
  };
}
