import type { Deck } from '../types/flashcard';
import { DEFAULT_DECK_CONFIG } from '../types/flashcard';
import { createNoteAndCard, db, getOrCreateDefaultNoteType } from './db';

export const STARTER_DECK_SIZE = 20;

function toId(value: number | undefined): number {
  if (value === undefined) {
    throw new Error('Dexie add() returned undefined');
  }

  return value;
}

export async function starterCards(): Promise<{ Front: string; Back: string }[]> {
  const { COURSE_ITEMS } = await import('@/features/guidedStudy/courseItems');
  return [...COURSE_ITEMS.values()]
    .flatMap(item => (item.kind === 'consonant' || item.kind === 'vowel' ? [item] : []))
    .sort((a, b) => a.introducedDay - b.introducedDay)
    .slice(0, STARTER_DECK_SIZE)
    .map(item => ({ Front: item.symbol.thai, Back: `${item.symbol.name} - ${item.symbol.sound}` }));
}

export async function seedDatabaseForBeginner(): Promise<void> {
  const existingDeck = await db.decks.where('name').equals('Thai Starter Deck').first();
  if (existingDeck) {
    return;
  }

  const cards = await starterCards();
  const now = new Date();
  const deckId = toId(
    await db.decks.add({
      name: 'Thai Starter Deck',
      createdAt: now,
      updatedAt: now,
      ...DEFAULT_DECK_CONFIG,
    } satisfies Omit<Deck, 'id'>),
  );

  const noteTypeId = await getOrCreateDefaultNoteType();
  for (const fields of cards) {
    await createNoteAndCard(noteTypeId, deckId, fields);
  }
}
