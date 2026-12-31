import { buildStudyQueue, getTodaysCounts, recordReview, saveSessionQueue } from '@/lib/study-session';
import type { Card, Deck } from '@/types/flashcard';
import { DEFAULT_DECK_CONFIG } from '@/types/flashcard';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockCards: Card[] = [];
interface MockLog {
  cardId: number;
  deckId: number;
  reviewedAt: Date;
  previousInterval: number;
}
const mockReviewLogs: MockLog[] = [];
const writes = vi.hoisted(() => ({
  transactions: 0,
  cards: [] as unknown[],
  logs: [] as unknown[],
  sessions: [] as unknown[],
  graduated: [] as unknown[],
  existingWords: [] as string[],
}));

vi.mock('@/lib/db', () => ({
  getOrCreateUserStats: () => Promise.resolve({ cardsReviewedToday: 3, lastStudyDate: '' }),
  db: {
    cards: {
      update: (_id: number, changes: unknown) => {
        writes.cards.push(changes);
        return Promise.resolve(1);
      },
      where: (query: string | Record<string, unknown>) => {
        if (typeof query === 'string') {
          return {
            equals: (val: number) => ({
              toArray: () => Promise.resolve(mockCards.filter(c => (query === 'deckId' ? c.deckId === val : false))),
              filter: (fn: (c: Card) => boolean) => ({
                toArray: () =>
                  Promise.resolve(mockCards.filter(c => (query === 'deckId' ? c.deckId === val : false)).filter(fn)),
              }),
            }),
          };
        }
        return {
          toArray: () =>
            Promise.resolve(
              mockCards.filter(c => Object.entries(query).every(([key, val]) => c[key as keyof Card] === val)),
            ),
        };
      },
    },
    reviewLogs: {
      where: (field: string) => ({
        aboveOrEqual: (since: Date) => ({
          filter: (fn: (l: MockLog) => boolean) => ({
            toArray: () => Promise.resolve(mockReviewLogs.filter(l => l.reviewedAt >= since).filter(fn)),
          }),
        }),
        equals: (val: number) => ({
          filter: (fn: (l: MockLog) => boolean) => ({
            first: () =>
              Promise.resolve(mockReviewLogs.filter(l => (field === 'cardId' ? l.cardId === val : false)).find(fn)),
          }),
        }),
      }),
      add: (log: unknown) => {
        writes.logs.push(log);
        return Promise.resolve(1);
      },
    },
    studySessions: {
      get: () => Promise.resolve({ newCardsSeen: 0, reviewCardsSeen: 0, correctCount: 0, totalReviewed: 4 }),
      update: (_id: number, changes: unknown) => {
        writes.sessions.push(changes);
        return Promise.resolve(1);
      },
    },
    userStats: {
      update: () => Promise.resolve(1),
    },
    graduatedWords: {
      where: () => ({
        equals: (word: string) => ({
          first: () => Promise.resolve(writes.existingWords.includes(word) ? { word } : undefined),
        }),
      }),
      add: (row: unknown) => {
        writes.graduated.push(row);
        return Promise.resolve(1);
      },
    },
    transaction: (_mode: string, _tables: unknown[], fn: () => Promise<unknown>) => {
      writes.transactions++;
      return fn();
    },
  },
}));

function makeCard(overrides: Partial<Card> & { id: number; deckId: number }): Card {
  return {
    noteId: 1,
    ordinal: 0,
    status: 'new',
    nextReview: new Date(),
    interval: 0,
    easeFactor: 250,
    repetitions: 0,
    lapses: 0,
    learningStep: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function makeDeck(overrides: Partial<Deck> = {}): Deck {
  return {
    id: 1,
    name: 'Test Deck',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...DEFAULT_DECK_CONFIG,
    ...overrides,
  };
}

describe('getTodaysCounts', () => {
  beforeEach(() => {
    mockReviewLogs.length = 0;
  });

  it('returns 0/0 when no reviews today', async () => {
    const result = await getTodaysCounts(1);
    expect(result.newToday).toBe(0);
    expect(result.reviewToday).toBe(0);
  });

  it('counts new cards (previousInterval = 0) and review cards separately', async () => {
    const today = new Date();
    mockReviewLogs.push(
      { cardId: 1, deckId: 1, reviewedAt: today, previousInterval: 0 },
      { cardId: 2, deckId: 1, reviewedAt: today, previousInterval: 0 },
      { cardId: 3, deckId: 1, reviewedAt: today, previousInterval: 5 },
    );

    const result = await getTodaysCounts(1);
    expect(result.newToday).toBe(2);
    expect(result.reviewToday).toBe(1);
  });

  it('counts a new card once across its learning steps and skips cards first seen before today', async () => {
    const today = new Date();
    const yesterday = new Date(Date.now() - 86_400_000 * 2);
    mockReviewLogs.push(
      { cardId: 1, deckId: 1, reviewedAt: today, previousInterval: 0 },
      { cardId: 1, deckId: 1, reviewedAt: today, previousInterval: 0 },
      { cardId: 1, deckId: 1, reviewedAt: today, previousInterval: 0 },
      { cardId: 2, deckId: 1, reviewedAt: yesterday, previousInterval: 0 },
      { cardId: 2, deckId: 1, reviewedAt: today, previousInterval: 0 },
    );

    const result = await getTodaysCounts(1);
    expect(result.newToday).toBe(1);
  });

  it('ignores reviews from other decks', async () => {
    const today = new Date();
    mockReviewLogs.push(
      { cardId: 1, deckId: 1, reviewedAt: today, previousInterval: 0 },
      { cardId: 2, deckId: 2, reviewedAt: today, previousInterval: 0 },
    );

    const result = await getTodaysCounts(1);
    expect(result.newToday).toBe(1);
    expect(result.reviewToday).toBe(0);
  });
});

describe('buildStudyQueue', () => {
  beforeEach(() => {
    mockCards.length = 0;
    mockReviewLogs.length = 0;
  });

  it('returns empty queue for deck with no cards', async () => {
    const deck = makeDeck();
    const result = await buildStudyQueue(deck);
    expect(result.cards).toHaveLength(0);
  });

  it('orders: learning → review → new', async () => {
    const past = new Date(Date.now() - 60000);
    mockCards.push(
      makeCard({ id: 1, deckId: 1, status: 'new' }),
      makeCard({ id: 2, deckId: 1, status: 'review', nextReview: past, interval: 3 }),
      makeCard({ id: 3, deckId: 1, status: 'learning', nextReview: past }),
    );

    const deck = makeDeck();
    const result = await buildStudyQueue(deck);

    expect(result.cards[0].id).toBe(3);
    expect(result.cards[1].id).toBe(2);
    expect(result.cards[2].id).toBe(1);
  });

  it('respects newCardsPerDay limit', async () => {
    for (let i = 1; i <= 5; i++) {
      mockCards.push(makeCard({ id: i, deckId: 1, status: 'new' }));
    }

    const deck = makeDeck({ newCardsPerDay: 2 });
    const result = await buildStudyQueue(deck);

    expect(result.newCount).toBe(2);
    expect(result.cards).toHaveLength(2);
  });

  it('respects reviewCardsPerDay limit', async () => {
    const past = new Date(Date.now() - 60000);
    for (let i = 1; i <= 10; i++) {
      mockCards.push(makeCard({ id: i, deckId: 1, status: 'review', nextReview: past, interval: 3 }));
    }

    const deck = makeDeck({ reviewCardsPerDay: 3 });
    const result = await buildStudyQueue(deck);

    expect(result.reviewCount).toBe(3);
    expect(result.cards).toHaveLength(3);
  });

  it('subtracts already-studied-today from daily limits', async () => {
    const today = new Date();
    for (let i = 0; i < 18; i++) {
      mockReviewLogs.push({ cardId: 100 + i, deckId: 1, reviewedAt: today, previousInterval: 0 });
    }

    for (let i = 1; i <= 5; i++) {
      mockCards.push(makeCard({ id: i, deckId: 1, status: 'new' }));
    }

    const deck = makeDeck({ newCardsPerDay: 20 });
    const result = await buildStudyQueue(deck);

    expect(result.newCount).toBe(2);
  });

  it('includes learning/relearning cards without daily limit', async () => {
    const past = new Date(Date.now() - 60000);
    for (let i = 1; i <= 5; i++) {
      mockCards.push(makeCard({ id: i, deckId: 1, status: 'learning', nextReview: past }));
    }

    const deck = makeDeck({ newCardsPerDay: 0, reviewCardsPerDay: 0 });
    const result = await buildStudyQueue(deck);

    expect(result.learningCount).toBe(5);
    expect(result.cards).toHaveLength(5);
  });

  it('does not include future review cards', async () => {
    const future = new Date(Date.now() + 86400000);
    mockCards.push(makeCard({ id: 1, deckId: 1, status: 'review', nextReview: future, interval: 3 }));

    const deck = makeDeck();
    const result = await buildStudyQueue(deck);

    expect(result.reviewCount).toBe(0);
    expect(result.cards).toHaveLength(0);
  });
});

describe('session writes', () => {
  beforeEach(() => {
    writes.transactions = 0;
    writes.cards = [];
    writes.logs = [];
    writes.sessions = [];
    writes.graduated = [];
    writes.existingWords = [];
  });

  it('saving the queue on pause leaves the reviewed count alone', async () => {
    await saveSessionQueue(7, [3, 4]);
    expect(writes.sessions).toHaveLength(1);
    expect(writes.sessions[0]).not.toHaveProperty('totalReviewed');
    expect(writes.sessions[0]).toMatchObject({ queue: [3, 4] });
  });

  it('writes card, log, session and graduation in one transaction without duplicating a graduated word', async () => {
    writes.existingWords = ['สวัสดี'];
    const card = makeCard({ id: 5, deckId: 1, status: 'learning' });
    const result = {
      easeFactor: 250,
      interval: 1,
      repetitions: 1,
      nextReview: new Date(),
      status: 'review' as const,
      lapses: 0,
      learningStep: 0,
    };

    const outcome = await recordReview({
      card,
      noteId: 9,
      deckId: 1,
      sessionId: 7,
      rating: 3,
      result,
      timeTakenMs: 100,
      remainingQueue: [6],
      completesSession: false,
      graduatedWord: { word: 'สวัสดี', meaning: 'hello' },
    });

    expect(writes.transactions).toBe(1);
    expect(writes.cards).toHaveLength(1);
    expect(writes.logs).toHaveLength(1);
    expect(writes.graduated).toHaveLength(0);
    expect(writes.sessions[0]).toMatchObject({ totalReviewed: 5, queue: [6] });
    expect(outcome.firstReviewToday).toBe(true);
  });
});
