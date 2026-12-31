import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isPracticeActivity } from '@/types/practice';
import { ERRANDS, STREET_SIGNS } from '../streetContent';
import { checkErrand, ERRANDS_KEY, loadErrands, stampActivity, stampedSignIds, stampSign } from '../streetProgress';

const store = vi.hoisted(() => new Map<string, unknown>());
vi.mock('@/lib/db', () => ({
  db: {
    practiceActivities: {
      get: (id: string) => Promise.resolve(store.get(id)),
      add: (row: { id: string }) => Promise.resolve(store.set(row.id, row)),
    },
    transaction: (_mode: string, _tables: unknown, action: () => Promise<unknown>) => action(),
  },
}));

const coffee = STREET_SIGNS.find(sign => sign.id === 'coffee') ?? STREET_SIGNS[0];
const errand = ERRANDS.find(entry => entry.signId === 'coffee') ?? ERRANDS[0];

beforeEach(() => {
  store.clear();
  localStorage.clear();
});

describe('stamping a sign', () => {
  it('saves a valid street practice entry that names the sign', () => {
    const activity = stampActivity(coffee, 1000);
    expect(isPracticeActivity(activity)).toBe(true);
    expect(activity).toMatchObject({ id: 'street:coffee', kind: 'street', label: 'Read the sign กาแฟ' });
  });

  it('stamps each sign only once', async () => {
    expect(await stampSign(coffee, 1000)).toBe(true);
    expect(await stampSign(coffee, 2000)).toBe(false);
    expect(store.size).toBe(1);
    expect(stampedSignIds([...store.values()] as { id: string; kind: 'street' }[])).toEqual(new Set(['coffee']));
  });

  it('ignores other practice when reading stamps', () => {
    expect(stampedSignIds([{ id: 'reading:2026-12-31:x', kind: 'reading' }])).toEqual(new Set());
  });
});

describe('errands', () => {
  it('counts the right sign only when it is readable', () => {
    expect(checkErrand(errand, 'coffee', true)).toBe('done');
    expect(checkErrand(errand, 'coffee', false)).toBe('unreadable');
    expect(checkErrand(errand, 'market', true)).toBe('wrong');
    expect(checkErrand(errand, 'market', false)).toBe('unreadable');
  });

  it('points every errand at a real sign', () => {
    for (const entry of ERRANDS) expect(STREET_SIGNS.some(sign => sign.id === entry.signId)).toBe(true);
  });

  it('keeps only known errands from storage and survives bad data', () => {
    localStorage.setItem(ERRANDS_KEY, JSON.stringify(['exit', 'nope']));
    expect(loadErrands()).toEqual(['exit']);
    localStorage.setItem(ERRANDS_KEY, '{bad');
    expect(loadErrands()).toEqual([]);
  });
});
