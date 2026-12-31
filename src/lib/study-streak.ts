import { db } from './db';
import { localDateKey } from './local-date';

export function getStreaks(dates: string[], now = new Date()): { current: number; longest: number } {
  if (dates.length === 0) return { current: 0, longest: 0 };
  const sorted = [...new Set(dates)].sort();
  const gap = (older: string, newer: string) => Math.round((Date.parse(newer) - Date.parse(older)) / 86400000);

  let longest = 1;
  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    streak = gap(sorted[i - 1], sorted[i]) === 1 ? streak + 1 : 1;
    longest = Math.max(longest, streak);
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const last = sorted[sorted.length - 1];
  let current = 0;
  if (last === localDateKey(now) || last === localDateKey(yesterday)) {
    current = 1;
    for (let i = sorted.length - 2; i >= 0 && gap(sorted[i], sorted[i + 1]) === 1; i--) current++;
  }
  return { current, longest: Math.max(longest, current) };
}

export interface StudySources {
  course: {
    run: { started: boolean; attempts: unknown[] };
    updatedAt: number;
    lastCompletedAt?: number;
    studyDays?: string[];
  }[];
  flashcards: Date[];
  practice: number[];
  dialogues: { completed: boolean; completedAt?: number }[];
  writing: { attempts: number; lastAttempt: number }[];
}

export function studyDatesFrom(sources: StudySources): string[] {
  const times: (number | Date)[] = [
    ...sources.course.flatMap(row => [
      ...(row.run.started || row.run.attempts.length > 0 ? [row.updatedAt] : []),
      ...(row.lastCompletedAt ? [row.lastCompletedAt] : []),
    ]),
    ...sources.flashcards,
    ...sources.practice,
    ...sources.dialogues.flatMap(row => (row.completed && row.completedAt ? [row.completedAt] : [])),
    ...sources.writing.flatMap(row => (row.attempts > 0 ? [row.lastAttempt] : [])),
  ];
  return [
    ...new Set([
      ...times
        .map(time => new Date(time))
        .filter(date => Number.isFinite(date.getTime()) && date.getTime() > 0)
        .map(date => localDateKey(date)),
      ...sources.course.flatMap(row => row.studyDays ?? []),
    ]),
  ];
}

export async function getStudyDates(): Promise<string[]> {
  const [course, flashcards, practice, dialogues, writing] = await Promise.all([
    db.missionProgress.toArray(),
    db.reviewLogs.orderBy('reviewedAt').keys(),
    db.practiceActivities.orderBy('occurredAt').keys(),
    db.lessonProgress.toArray(),
    db.writingPadStats.toArray(),
  ]);
  return studyDatesFrom({
    course,
    flashcards: flashcards as Date[],
    practice: practice as number[],
    dialogues,
    writing,
  });
}

export async function getStudyStreak(now = new Date()): Promise<{ current: number; longest: number; today: boolean }> {
  const dates = await getStudyDates();
  return { ...getStreaks(dates, now), today: dates.includes(localDateKey(now)) };
}
