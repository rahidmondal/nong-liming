import { COURSE_DAYS } from './coursePlan';
import { symbolKind } from './courseMissions';
import type { CourseNotesContent } from './missionTypes';

export interface PracticeLink {
  to: string;
  title: string;
  detail: string;
}

const CHARTS = [
  { kind: 'consonant', tab: 'consonants', title: 'Consonant chart' },
  { kind: 'vowel', tab: 'vowels', title: 'Vowel chart' },
  { kind: 'digit', tab: 'numbers', title: 'Number chart' },
] as const;

export function practiceLinksFor(course: CourseNotesContent): PracticeLink[] {
  const title = COURSE_DAYS.at(course.day - 1)?.title ?? '';
  const kinds = new Set(course.symbols.map(symbolKind));
  const links: PracticeLink[] = CHARTS.filter(chart => kinds.has(chart.kind)).map(chart => ({
    to: `/reference?tab=${chart.tab}`,
    title: chart.title,
    detail: 'See today’s letters next to the ones you will meet later.',
  }));
  if (/tone/i.test(title) || course.symbols.some(symbol => symbol.name.includes('tone mark')))
    links.push({ to: '/tone-trainer', title: 'Tone trainer', detail: 'Train your ear on the tones from this lesson.' });
  if (course.symbols.length === 0 && course.speak.length > 0)
    links.push({ to: '/lessons', title: 'Conversations', detail: 'Use phrases like these in a short dialogue.' });
  return links;
}
