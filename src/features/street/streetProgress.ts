import { recordPractice } from '@/lib/practice-activity';
import type { PracticeActivity } from '@/types/practice';
import { ERRANDS, type Errand, type StreetSign } from './streetContent';

export const ERRANDS_KEY = 'nong-liming-street-errands';

export type ErrandResult = 'done' | 'unreadable' | 'wrong';

export function stampId(signId: string): string {
  return `street:${signId}`;
}

export function stampActivity(sign: StreetSign, now = Date.now()): PracticeActivity {
  return { id: stampId(sign.id), kind: 'street', label: `Read the sign ${sign.thai}`, occurredAt: now };
}

export function stampSign(sign: StreetSign, now = Date.now()): Promise<boolean> {
  return recordPractice(stampActivity(sign, now));
}

export function stampedSignIds(activities: readonly Pick<PracticeActivity, 'id' | 'kind'>[]): Set<string> {
  return new Set(
    activities.filter(row => row.kind === 'street' && row.id.startsWith('street:')).map(row => row.id.slice(7)),
  );
}

export function checkErrand(errand: Errand, signId: string, readable: boolean): ErrandResult {
  if (!readable) return 'unreadable';
  return errand.signId === signId ? 'done' : 'wrong';
}

export function loadErrands(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(ERRANDS_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return ERRANDS.map(errand => errand.id).filter(id => saved.includes(id));
  } catch {
    return [];
  }
}

export function saveErrands(done: readonly string[]): void {
  try {
    localStorage.setItem(ERRANDS_KEY, JSON.stringify(done));
  } catch {
    return;
  }
}
