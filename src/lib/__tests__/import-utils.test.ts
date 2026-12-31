import { describe, expect, it, vi } from 'vitest';
import type { ParsedApkg } from '@/lib/apkg-parser';

const calls = vi.hoisted(() => ({
  transactions: 0,
  noteBatches: [] as number[],
  cardBatches: [] as number[],
  media: [] as { filename: string; deckId: number }[],
}));

vi.mock('@/lib/db', () => {
  let nextId = 1;
  return {
    getOrCreateDefaultNoteType: () => Promise.resolve(99),
    db: {
      transaction: (_mode: string, _tables: unknown[], fn: () => Promise<unknown>) => {
        calls.transactions++;
        return fn();
      },
      noteTypes: { add: () => Promise.resolve(nextId++) },
      decks: { add: () => Promise.resolve(nextId++) },
      notes: {
        bulkAdd: (rows: unknown[]) => {
          calls.noteBatches.push(rows.length);
          return Promise.resolve(rows.map(() => nextId++));
        },
      },
      cards: {
        bulkAdd: (rows: unknown[]) => {
          calls.cardBatches.push(rows.length);
          return Promise.resolve(rows.length);
        },
      },
      mediaFiles: {
        bulkPut: (rows: { filename: string; deckId: number }[]) => {
          calls.media.push(...rows.map(({ filename, deckId }) => ({ filename, deckId })));
          return Promise.resolve();
        },
      },
    },
  };
});

const { importApkgToDb } = await import('../import-utils');

describe('importApkgToDb', () => {
  it('writes notes and cards in bulk inside one transaction and reports progress', async () => {
    const notes = Array.from({ length: 501 }, (_, i) => ({ modelId: 'm', fields: { Front: `w${String(i)}[sound:a.mp3]` } }));
    const parsed = {
      models: [{ id: 'm', name: 'Basic', fields: [{ name: 'Front' }], templates: [], css: '' }],
      decks: [{ name: 'Deck', notes, mediaRefs: ['a.mp3'] }],
      availableMedia: ['a.mp3'],
      getMediaBlob: () => Promise.resolve(new Blob(['x'], { type: 'audio/mpeg' })),
    } as unknown as ParsedApkg;
    const progress: string[] = [];

    const count = await importApkgToDb(parsed, p => progress.push(`${p.stage}:${String(p.done)}/${String(p.total)}`));

    expect(count).toBe(501);
    expect(calls.transactions).toBe(1);
    expect(calls.noteBatches).toEqual([500, 1]);
    expect(calls.cardBatches).toEqual([500, 1]);
    expect(progress).toEqual(['cards:500/501', 'cards:501/501', 'media:1/1']);
    expect(calls.media).toHaveLength(1);
    expect(calls.media[0].filename).toMatch(/^a_.+\.mp3$/);
    expect(calls.media[0].deckId).toBe(2);
  });
});
