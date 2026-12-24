import outline from './course/courseOutline.json';

export type CourseDuration = 30 | 45 | 60;
export type CourseDayKind = 'lesson' | 'review' | 'checkpoint';

export interface CourseDay {
  id: string;
  day: number;
  missionId: string;
  kind: CourseDayKind;
  title: string;
  goal: string;
  minutes: number;
}

export const COURSE_STAGES = outline.stages;

export const COURSE_DAYS: CourseDay[] = outline.days.map(item => {
  const missionId = `thai-day-${String(item.day).padStart(2, '0')}`;
  return { ...item, id: `lesson-${missionId}`, missionId, kind: item.kind as CourseDayKind };
});

export function courseDayUrl(day: CourseDay) {
  return `/learn/${day.missionId}?day=${encodeURIComponent(day.id)}`;
}

export function buildCoursePlan(duration: CourseDuration): CourseDay[] {
  return COURSE_DAYS.slice(0, duration);
}
