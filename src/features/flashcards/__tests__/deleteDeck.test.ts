import { beforeEach, describe, expect, it, vi } from 'vitest';

type Row = Record<string, unknown>;

const state = vi.hoisted(() => ({
  tables: {} as Record<string, Row[]>,
  keys: {} as Record<string, string>,
  released: [] as string[],
  transactions: 0,
}));

vi.mock('@/lib/db', () => {
  const table = (name: string) => {
    const key = () => state.keys[name] ?? 'id';
    const rows = () => state.tables[name];
    const where = (field: string) => ({
      equals: (value: unknown) => {
        const matches = () => rows().filter(r => r[field] === value);
        return {
          each: (fn: (r: Row) => void) => {
            matches().forEach(fn);
            return Promise.resolve();
          },
          primaryKeys: () => Promise.resolve(matches().map(r => r[key()])),
          count: () => Promise.resolve(matches().length),
          delete: () => {
            state.tables[name] = rows().filter(r => r[field] !== value);
            return Promise.resolve();
          },
        };
      },
    });
    return {
      where,
      each: (fn: (r: Row) => void) => {
        rows().forEach(fn);
        return Promise.resolve();
      },
      delete: (id: unknown) => {
        state.tables[name] = rows().filter(r => r[key()] !== id);
        return Promise.resolve();
      },
      bulkDelete: (ids: unknown[]) => {
        state.tables[name] = rows().filter(r => !ids.includes(r[key()]));
        return Promise.resolve();
      },
      update: (id: unknown, changes: Row) => {
        const row = rows().find(r => r[key()] === id);
        if (row) Object.assign(row, changes);
        return Promise.resolve(row ? 1 : 0);
      },
    };
  };
  const names = ['decks', 'cards', 'notes', 'reviewLogs', 'studySessions', 'mediaFiles', 'noteTypes'];
  const db: Record<string, unknown> = Object.fromEntries(names.map(n => [n, table(n)]));
  db.transaction = (_mode: string, _tables: unknown[], fn: () => Promise<unknown>) => {
    state.transactions++;
    return fn();
  };
  return {
    db,
    releaseMediaUrls: (names: Iterable<string>) => {
      state.released.push(...names);
    },
  };
});

const { deleteDeck } = await import('../deleteDeck');

beforeEach(() => {
  state.released = [];
  state.transactions = 0;
  state.keys = { mediaFiles: 'filename' };
  state.tables = {
    decks: [{ id: 1 }, { id: 2 }],
    noteTypes: [{ id: 10 }, { id: 11 }],
    notes: [
      { id: 100, deckId: 1, noteTypeId: 10, fields: { Front: '[sound:own.mp3]' } },
      { id: 101, deckId: 1, noteTypeId: 11, fields: { Front: '<img src="shared.png">' } },
      { id: 200, deckId: 2, noteTypeId: 11, fields: { Front: '<img src="shared.png">' } },
    ],
    cards: [
      { id: 1000, deckId: 1 },
      { id: 2000, deckId: 2 },
    ],
    reviewLogs: [
      { id: 1, deckId: 1 },
      { id: 2, deckId: 2 },
    ],
    studySessions: [
      { id: 1, deckId: 1 },
      { id: 2, deckId: 2 },
    ],
    mediaFiles: [
      { filename: 'own.mp3', deckId: 1 },
      { filename: 'shared.png', deckId: 1 },
      { filename: 'other.png', deckId: 2 },
    ],
  };
});

describe('deleteDeck', () => {
  it('removes everything the deck owns in one transaction and keeps media other decks use', async () => {
    await deleteDeck(1);

    expect(state.transactions).toBe(1);
    expect(state.tables.decks).toEqual([{ id: 2 }]);
    expect(state.tables.cards).toEqual([{ id: 2000, deckId: 2 }]);
    expect(state.tables.notes.map(n => n.id)).toEqual([200]);
    expect(state.tables.reviewLogs).toEqual([{ id: 2, deckId: 2 }]);
    expect(state.tables.studySessions).toEqual([{ id: 2, deckId: 2 }]);
    expect(state.tables.mediaFiles).toEqual([
      { filename: 'shared.png', deckId: 2 },
      { filename: 'other.png', deckId: 2 },
    ]);
    expect(state.tables.noteTypes).toEqual([{ id: 11 }]);
    expect(state.released).toEqual(['own.mp3']);
  });
});
