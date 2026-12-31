import { Dialog } from '@/components/Dialog';
import { db } from '@/lib/db';
import { DEFAULT_DECK_CONFIG } from '@/types/flashcard';
import { useRef, useState } from 'react';

interface CreateDeckDialogProps {
  open: boolean;
  onClose: () => void;
}

export function CreateDeckDialog({ open, onClose }: CreateDeckDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    try {
      const now = new Date();
      await db.decks.add({
        name: name.trim(),
        description: description.trim() || undefined,
        ...DEFAULT_DECK_CONFIG,
        createdAt: now,
        updatedAt: now,
      });
      setName('');
      setDescription('');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Create New Deck" initialFocusRef={nameRef} dismissible={!saving}>
      <form onSubmit={e => void handleSubmit(e)} className="space-y-4">
        <div>
          <label htmlFor="deck-name" className="block text-sm font-medium text-foreground mb-1.5">
            Deck Name <span className="text-destructive">*</span>
          </label>
          <input
            ref={nameRef}
            id="deck-name"
            type="text"
            value={name}
            onChange={e => {
              setName(e.target.value);
            }}
            placeholder="e.g. Thai Vocabulary"
            className="w-full px-4 py-3 bg-background border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            required
          />
        </div>

        <div>
          <label htmlFor="deck-description" className="block text-sm font-medium text-foreground mb-1.5">
            Description <span className="text-muted-foreground text-xs">(optional)</span>
          </label>
          <textarea
            id="deck-description"
            value={description}
            onChange={e => {
              setDescription(e.target.value);
            }}
            placeholder="What is this deck about?"
            rows={3}
            className="w-full px-4 py-3 bg-background border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all resize-none"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-muted text-foreground rounded-xl font-medium hover:bg-muted/80 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim() || saving}
            className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-xl font-medium shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Creating...' : 'Create Deck'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
