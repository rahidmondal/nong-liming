import { db } from '@/lib/db';
import { localDateKey } from '@/lib/local-date';
import type { CardStatus, Deck } from '@/types/flashcard';
import { DEFAULT_EASE_FACTOR } from '@/types/flashcard';

export interface DailyReviewCount {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface CardStatusBreakdown {
  new: number;
  learning: number;
  review: number;
  relearning: number;
}

export interface DeckStats {
  deckId: number;
  deckName: string;
  totalCards: number;
  totalNotes: number;
  newCards: number;
  learningCards: number;
  reviewCards: number;
  relearningCards: number;
  averageEase: number;
}

export interface OverallStats {
  totalDecks: number;
  totalCards: number;
  totalNotes: number;
  totalReviews: number;
  reviewsToday: number;
  cardBreakdown: CardStatusBreakdown;
}

export async function getDailyReviews(days = 30): Promise<DailyReviewCount[]> {
  const since = new Date();
  since.setDate(since.getDate() - days);
  since.setHours(0, 0, 0, 0);

  const logs = await db.reviewLogs.where('reviewedAt').above(since).toArray();

  const countMap = new Map<string, number>();
  for (const log of logs) {
    const key = localDateKey(log.reviewedAt);
    countMap.set(key, (countMap.get(key) ?? 0) + 1);
  }

  const result: DailyReviewCount[] = [];
  for (let i = days; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = localDateKey(d);
    result.push({ date: key, count: countMap.get(key) ?? 0 });
  }
  return result;
}

export async function getOverallStats(): Promise<OverallStats> {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const statusCount = (status: CardStatus) => db.cards.where('status').equals(status).count();
  const [totalDecks, totalCards, totalNotes, totalReviews, reviewsToday, newCards, learning, review, relearning] =
    await Promise.all([
      db.decks.count(),
      db.cards.count(),
      db.notes.count(),
      db.reviewLogs.count(),
      db.reviewLogs.where('reviewedAt').aboveOrEqual(startOfToday).count(),
      statusCount('new'),
      statusCount('learning'),
      statusCount('review'),
      statusCount('relearning'),
    ]);

  return {
    totalDecks,
    totalCards,
    totalNotes,
    totalReviews,
    reviewsToday,
    cardBreakdown: { new: newCards, learning, review, relearning },
  };
}

async function getOneDeckStats(deck: Deck & { id: number }): Promise<DeckStats> {
  const deckId = deck.id;
  const statusCount = (status: CardStatus) => db.cards.where('[deckId+status]').equals([deckId, status]).count();
  let seenEase = 0;
  const [totalNotes, newCards, learningCards, reviewCards, relearningCards] = await Promise.all([
    db.notes.where('deckId').equals(deckId).count(),
    statusCount('new'),
    statusCount('learning'),
    statusCount('review'),
    statusCount('relearning'),
    db.cards
      .where('[deckId+status]')
      .anyOf([
        [deckId, 'learning'],
        [deckId, 'review'],
        [deckId, 'relearning'],
      ])
      .each(card => {
        seenEase += card.easeFactor;
      }),
  ]);

  const totalCards = newCards + learningCards + reviewCards + relearningCards;
  return {
    deckId,
    deckName: deck.name,
    totalCards,
    totalNotes,
    newCards,
    learningCards,
    reviewCards,
    relearningCards,
    averageEase: totalCards > 0 ? (seenEase + newCards * DEFAULT_EASE_FACTOR) / totalCards : DEFAULT_EASE_FACTOR,
  };
}

export async function getDeckStats(): Promise<DeckStats[]> {
  const decks = await db.decks.toArray();
  return Promise.all(
    decks.filter((deck): deck is Deck & { id: number } => deck.id !== undefined).map(deck => getOneDeckStats(deck)),
  );
}

export interface RetentionPoint {
  date: string;
  retention: number;
}

export async function getRecentRetention(activeDays = 14): Promise<RetentionPoint[]> {
  const days = new Map<string, { attempts: number; successes: number }>();
  await db.reviewLogs
    .orderBy('reviewedAt')
    .reverse()
    .until(log => {
      const key = localDateKey(log.reviewedAt);
      return !days.has(key) && days.size >= activeDays;
    })
    .each(log => {
      const key = localDateKey(log.reviewedAt);
      const day = days.get(key) ?? { attempts: 0, successes: 0 };
      day.attempts += 1;
      if (log.rating >= 3) day.successes += 1;
      days.set(key, day);
    });

  return Array.from(days.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, { attempts, successes }]) => ({
      date: key.slice(5),
      retention: Math.round((successes / attempts) * 100),
    }));
}
