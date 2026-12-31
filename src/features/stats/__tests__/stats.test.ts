import { describe, expect, it, vi } from 'vitest';

const cards = [
  { deckId: 1, status: 'new', easeFactor: 250 },
  { deckId: 1, status: 'review', easeFactor: 210 },
  { deckId: 1, status: 'learning', easeFactor: 230 },
];

vi.mock('@/lib/db', () => {
  const matching = (keys: unknown[][]) =>
    cards.filter(c => keys.some(([deckId, status]) => c.deckId === deckId && c.status === status));
  return {
    db: {
      decks: { toArray: () => Promise.resolve([{ id: 1, name: 'Thai' }]) },
      notes: { where: () => ({ equals: () => ({ count: () => Promise.resolve(3) }) }) },
      cards: {
        toArray: () => Promise.reject(new Error('loaded every card')),
        where: () => ({
          equals: (key: unknown[]) => ({ count: () => Promise.resolve(matching([key]).length) }),
          anyOf: (keys: unknown[][]) => ({
            each: (fn: (c: (typeof cards)[number]) => void) => {
              matching(keys).forEach(fn);
              return Promise.resolve();
            },
          }),
        }),
      },
    },
  };
});

const { getDeckStats } = await import('../lib/stats');

describe('getDeckStats', () => {
  it('counts per deck through indexes without loading every card', async () => {
    const [deck] = await getDeckStats();
    expect(deck).toMatchObject({ totalCards: 3, totalNotes: 3, newCards: 1, reviewCards: 1, learningCards: 1 });
    expect(deck.averageEase).toBeCloseTo((250 + 210 + 230) / 3);
  });
});
