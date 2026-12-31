import { Dialog } from '@/components/Dialog';
import { createNoteAndCard, getOrCreateDefaultNoteType } from '@/lib/db';
import { useRef, useState } from 'react';

interface AddCardDialogProps {
  open: boolean;
  deckId: number;
  onClose: () => void;
}

export function AddCardDialog({ open, deckId, onClose }: AddCardDialogProps) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [saving, setSaving] = useState(false);
  const [addedCount, setAddedCount] = useState(0);
  const frontRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;

    setSaving(true);
    try {
      const noteTypeId = await getOrCreateDefaultNoteType();
      await createNoteAndCard(noteTypeId, deckId, {
        Front: front.trim(),
        Back: back.trim(),
      });
      setFront('');
      setBack('');
      setAddedCount(c => c + 1);
      frontRef.current?.focus();
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setAddedCount(0);
    setFront('');
    setBack('');
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Add Card"
      description={addedCount > 0 ? `${String(addedCount)} card${addedCount > 1 ? 's' : ''} added` : undefined}
      initialFocusRef={frontRef}
    >
      <form onSubmit={e => void handleSubmit(e)} className="space-y-4">
        <div>
          <label htmlFor="card-front" className="block text-sm font-medium text-foreground mb-1.5">
            Front <span className="text-destructive">*</span>
          </label>
          <textarea
            ref={frontRef}
            id="card-front"
            value={front}
            onChange={e => {
              setFront(e.target.value);
            }}
            placeholder="Question or prompt"
            rows={3}
            className="w-full px-4 py-3 bg-background border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all resize-none"
            required
          />
        </div>

        <div>
          <label htmlFor="card-back" className="block text-sm font-medium text-foreground mb-1.5">
            Back <span className="text-destructive">*</span>
          </label>
          <textarea
            id="card-back"
            value={back}
            onChange={e => {
              setBack(e.target.value);
            }}
            placeholder="Answer"
            rows={3}
            className="w-full px-4 py-3 bg-background border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all resize-none"
            required
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 px-4 py-3 bg-muted text-foreground rounded-xl font-medium hover:bg-muted/80 transition-colors"
          >
            Done
          </button>
          <button
            type="submit"
            disabled={!front.trim() || !back.trim() || saving}
            className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-xl font-medium shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Adding...' : 'Add Card'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
