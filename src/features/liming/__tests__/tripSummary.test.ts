import { describe, expect, it } from 'vitest';
import { cityChores } from '@/features/journey/journeyLogic';
import { emptyJourney } from '@/features/journey/journeyTypes';
import { tripSummary } from '../tripSummary';

describe('the trip summary', () => {
  it('counts jobs done and jobs ready today from the journey row', () => {
    const row = { ...emptyJourney(), prologueSeen: true, baht: 45, chores: { 'airport-hello': '2026-12-31' } };
    expect(tripSummary(row, new Set([1, 2]), '2026-12-31')).toMatchObject({
      started: true,
      city: 'Chiang Mai',
      baht: 45,
      jobsDone: 1,
      jobsReady: 1,
    });
  });

  it('counts only the current city’s jobs as ready', () => {
    const row = { ...emptyJourney(), prologueSeen: true, city: 'bangkok' as const };
    const everyDay = new Set(Array.from({ length: 45 }, (_, index) => index + 1));
    expect(tripSummary(row, everyDay, '2026-12-31').jobsReady).toBe(cityChores('bangkok').length);
    expect(tripSummary({ ...row, city: 'hua-hin' }, everyDay, '2026-12-31').jobsReady).toBe(0);
  });

  it('tolerates a missing row and cities it does not know yet', () => {
    expect(tripSummary(undefined, new Set(), '2026-12-31')).toMatchObject({ started: false, baht: 0, jobsDone: 0 });
    expect(tripSummary({ city: 'hua-hin', prologueSeen: true }, new Set(), '2026-12-31').city).toBe('Hua Hin');
  });
});
