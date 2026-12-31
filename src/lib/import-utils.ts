import type { Card, MediaFile, Note } from '@/types/flashcard';
import { DEFAULT_DECK_CONFIG, DEFAULT_EASE_FACTOR } from '@/types/flashcard';
import { type ParsedApkg } from './apkg-parser';
import { db, getOrCreateDefaultNoteType } from './db';

export interface ImportProgress {
  stage: 'cards' | 'media';
  done: number;
  total: number;
}

export function describeImportProgress({ stage, done, total }: ImportProgress): string {
  if (stage === 'media') return `Saving audio and pictures: ${String(done)} / ${String(total)}`;
  return `${String(done)} / ${String(total)} ${total === 1 ? 'card' : 'cards'}`;
}

const NOTE_BATCH_SIZE = 500;
const MEDIA_BATCH_SIZE = 50;

function renameMediaRefs(value: string, renameMap: Map<string, string>): string {
  return value
    .replace(/(<img[^>]+src=["'])([^"']+)["']/gi, (match: string, prefix: string, fname: string) => {
      const newName = renameMap.get(fname);
      return newName ? `${prefix}${newName}"` : match;
    })
    .replace(/(\[sound:)([^\]]+)(\])/gi, (match: string, prefix: string, fname: string, end: string) => {
      const newName = renameMap.get(fname);
      return newName ? `${prefix}${newName}${end}` : match;
    });
}

export async function importApkgToDb(
  parsedResult: ParsedApkg,
  onProgress: (progress: ImportProgress) => void,
): Promise<number> {
  const suffix = `_${Date.now().toString(36)}`;

  const renameMap = new Map<string, string>();
  for (const filename of parsedResult.availableMedia) {
    const ext = filename.split('.').pop() ?? '';
    const name = filename.replace(`.${ext}`, '');
    renameMap.set(filename, `${name}${suffix}.${ext}`);
  }

  const totalNotes = parsedResult.decks.reduce((sum, deck) => sum + deck.notes.length, 0);
  const mediaToDeckId = new Map<string, number>();
  let lastDeckId = 0;

  const totalCards = await db.transaction('rw', [db.noteTypes, db.decks, db.notes, db.cards], async () => {
    const modelIdMap = new Map<string, number>();
    for (const model of parsedResult.models) {
      const noteTypeId = await db.noteTypes.add({
        name: model.name,
        fields: model.fields.map(f => f.name),
        questionTemplate: model.templates[0]?.qfmt ?? '{{Front}}',
        answerTemplate: model.templates[0]?.afmt ?? '{{FrontSide}}<hr id="answer">{{Back}}',
        css: model.css,
        createdAt: new Date(),
      });
      if (noteTypeId === undefined) throw new Error('Failed to add NoteType');
      modelIdMap.set(model.id, noteTypeId);
    }

    const defaultNoteTypeId = await getOrCreateDefaultNoteType();
    let done = 0;

    for (const parsedDeck of parsedResult.decks) {
      const now = new Date();
      const deckId = await db.decks.add({
        name: parsedDeck.name,
        createdAt: now,
        updatedAt: now,
        ...DEFAULT_DECK_CONFIG,
      });
      if (deckId === undefined) throw new Error('Failed to add Deck');
      lastDeckId = deckId;

      for (const ref of parsedDeck.mediaRefs) {
        mediaToDeckId.set(renameMap.get(ref) ?? ref, deckId);
      }

      for (let i = 0; i < parsedDeck.notes.length; i += NOTE_BATCH_SIZE) {
        const batch = parsedDeck.notes.slice(i, i + NOTE_BATCH_SIZE);
        const notes: Note[] = batch.map(parsedNote => {
          const fields: Record<string, string> = {};
          for (const [key, value] of Object.entries(parsedNote.fields)) {
            fields[key] = renameMediaRefs(value, renameMap);
          }
          return {
            noteTypeId: modelIdMap.get(parsedNote.modelId) ?? defaultNoteTypeId,
            deckId,
            fields,
            tags: [],
            createdAt: now,
            updatedAt: now,
          };
        });

        const noteIds = await db.notes.bulkAdd(notes, { allKeys: true });
        const cards: Card[] = noteIds.map(noteId => ({
          noteId: noteId ?? 0,
          deckId,
          ordinal: 0,
          status: 'new',
          nextReview: now,
          interval: 0,
          easeFactor: DEFAULT_EASE_FACTOR,
          repetitions: 0,
          lapses: 0,
          learningStep: 0,
          createdAt: now,
          updatedAt: now,
        }));
        await db.cards.bulkAdd(cards);

        done += batch.length;
        onProgress({ stage: 'cards', done, total: totalNotes });
      }
    }

    return done;
  });

  const mediaFiles = parsedResult.availableMedia;
  for (let i = 0; i < mediaFiles.length; i += MEDIA_BATCH_SIZE) {
    const batch = mediaFiles.slice(i, i + MEDIA_BATCH_SIZE);
    const rows = await Promise.all(
      batch.map(async (originalFilename): Promise<MediaFile | null> => {
        try {
          const blob = await parsedResult.getMediaBlob(originalFilename);
          if (!blob) return null;
          const filename = renameMap.get(originalFilename) ?? originalFilename;
          return {
            filename,
            data: blob,
            mimeType: blob.type,
            deckId: mediaToDeckId.get(filename) ?? lastDeckId,
            createdAt: new Date(),
          };
        } catch (e) {
          console.warn(`Failed to read media: ${originalFilename}`, e);
          return null;
        }
      }),
    );

    const ready = rows.filter((row): row is MediaFile => row !== null);
    try {
      await db.mediaFiles.bulkPut(ready);
    } catch (e) {
      console.warn('Failed to store a batch of media', e);
    }

    onProgress({ stage: 'media', done: Math.min(i + MEDIA_BATCH_SIZE, mediaFiles.length), total: mediaFiles.length });
    await new Promise(resolve => setTimeout(resolve, 0));
  }

  return totalCards;
}
