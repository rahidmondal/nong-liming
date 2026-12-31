import { Dialog } from '@/components/Dialog';
import { db } from '@/lib/db';
import { Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface RenameDeckDialogProps {
  deckId: number | null;
  currentName: string;
  onClose: () => void;
}

export function RenameDeckDialog({ deckId, currentName, onClose }: RenameDeckDialogProps) {
  const [name, setName] = useState(currentName);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(currentName);
  }, [currentName]);

  const handleSave = async () => {
    if (deckId === null || !name.trim()) return;
    await db.decks.update(deckId, { name: name.trim() });
    onClose();
  };

  return (
    <Dialog
      open={deckId !== null}
      onClose={onClose}
      title="Rename Deck"
      initialFocusRef={inputRef}
      className="max-w-sm"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="rename-input" className="text-sm font-medium text-foreground">
            Deck Name
          </label>
          <input
            ref={inputRef}
            id="rename-input"
            type="text"
            value={name}
            onChange={e => {
              setName(e.target.value);
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                void handleSave();
              }
            }}
            className="w-full px-3 py-2 bg-input rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="e.g. Thai Vocabulary"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-muted text-foreground rounded-xl font-medium hover:bg-muted/80 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => void handleSave()}
            disabled={!name.trim()}
            className="flex-1 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium shadow-md hover:shadow-lg transition-all disabled:opacity-50"
          >
            <Pencil className="w-4 h-4 inline-block mr-2" />
            Save
          </button>
        </div>
      </div>
    </Dialog>
  );
}
