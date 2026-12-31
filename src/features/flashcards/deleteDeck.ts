import { db, releaseMediaUrls } from '@/lib/db';
import { extractMediaReferences } from '@/lib/template-engine';

export async function deleteDeck(deckId: number): Promise<void> {
  const removedMedia = await db.transaction(
    'rw',
    [db.decks, db.cards, db.notes, db.reviewLogs, db.studySessions, db.mediaFiles, db.noteTypes],
    async () => {
      const noteTypeIds = new Set<number>();
      await db.notes
        .where('deckId')
        .equals(deckId)
        .each(note => {
          noteTypeIds.add(note.noteTypeId);
        });
      const ownedMedia = await db.mediaFiles.where('deckId').equals(deckId).primaryKeys();

      await db.cards.where('deckId').equals(deckId).delete();
      await db.notes.where('deckId').equals(deckId).delete();
      await db.reviewLogs.where('deckId').equals(deckId).delete();
      await db.studySessions.where('deckId').equals(deckId).delete();
      await db.decks.delete(deckId);

      const reassigned = new Map<string, number>();
      if (ownedMedia.length > 0) {
        const owned = new Set(ownedMedia);
        await db.notes.each(note => {
          for (const ref of extractMediaReferences(note.fields)) {
            if (owned.has(ref) && !reassigned.has(ref)) reassigned.set(ref, note.deckId);
          }
        });
        for (const [filename, otherDeckId] of reassigned) {
          await db.mediaFiles.update(filename, { deckId: otherDeckId });
        }
      }
      const removed = ownedMedia.filter(filename => !reassigned.has(filename));
      await db.mediaFiles.bulkDelete(removed);

      for (const noteTypeId of noteTypeIds) {
        const stillUsed = await db.notes.where('noteTypeId').equals(noteTypeId).count();
        if (stillUsed === 0) await db.noteTypes.delete(noteTypeId);
      }

      return removed;
    },
  );
  releaseMediaUrls(removedMedia);
}
