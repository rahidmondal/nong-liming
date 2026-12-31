import { createNoteAndCard, db, getOrCreateDefaultNoteType } from '@/lib/db';
import type { Deck } from '@/types/flashcard';
import { useLiveQuery } from 'dexie-react-hooks';
import { Dialog } from '@/components/Dialog';
import { buttonPrimary, buttonSecondary } from '@/lib/ui';
import { useEffect, useState, type RefObject } from 'react';
import type { DictionaryEntryData } from './dictionaryData';

interface AddFromDictionaryDialogProps {
  open: boolean;
  entry: DictionaryEntryData | null;
  onClose: () => void;
  onAdded: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

export function AddFromDictionaryDialog({
  open,
  entry,
  onClose,
  onAdded,
  returnFocusRef,
}: AddFromDictionaryDialogProps) {
  const decks = useLiveQuery<Deck[]>(() => db.decks.orderBy('createdAt').reverse().toArray());
  const [selectedDeckId, setSelectedDeckId] = useState<number | ''>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (decks && decks.length > 0 && selectedDeckId === '') {
      setSelectedDeckId(decks[0].id ?? '');
    }
  }, [decks, selectedDeckId]);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!entry || selectedDeckId === '' || saving) return;

    setSaving(true);
    try {
      const noteTypeId = await getOrCreateDefaultNoteType();

      const front = entry.word;
      const back = `<p><strong>${entry.meaning}</strong></p><p><em>Pronunciation:</em> ${entry.pronunciation}</p><p><em>Example:</em> ${entry.example}</p>`;

      await createNoteAndCard(noteTypeId, selectedDeckId, {
        Front: front,
        Back: back,
      });
      onAdded();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open && entry !== null} onClose={onClose} title="Add to deck" returnFocusRef={returnFocusRef}>
      {entry && (
        <form
          onSubmit={e => {
            void handleSubmit(e);
          }}
          className="space-y-4"
        >
          <div className="p-4 bg-muted/50 rounded-2xl">
            <p lang="th" className="text-lg font-bold font-sarabun mb-1">
              {entry.word}
            </p>
            <p className="text-sm text-foreground">{entry.meaning}</p>
            <p className="text-xs text-muted-foreground mt-1">{entry.pronunciation}</p>
          </div>

          <div>
            <label htmlFor="deck-select" className="block text-sm font-semibold text-foreground mb-1.5">
              Deck
            </label>
            {decks && decks.length > 0 ? (
              <select
                id="deck-select"
                value={selectedDeckId}
                onChange={e => {
                  setSelectedDeckId(Number(e.target.value));
                }}
                className="w-full px-4 py-3 bg-background border border-input rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
                required
              >
                {decks.map(deck => (
                  <option key={deck.id} value={deck.id}>
                    {deck.name}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-sm text-destructive">Create a deck first, in Review → Your flashcards.</p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className={`${buttonSecondary} flex-1`}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={selectedDeckId === '' || saving || decks?.length === 0}
              className={`${buttonPrimary} flex-1`}
            >
              {saving ? 'Adding…' : 'Add card'}
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
