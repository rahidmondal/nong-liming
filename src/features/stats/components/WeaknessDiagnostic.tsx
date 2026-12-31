import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function WeaknessDiagnostic() {
  const weakCards = useLiveQuery(async () => {
    const allCards = await db.cards.toArray();
    const active = allCards.filter(c => c.status !== 'new');
    const topCards = active
      .map(c => ({ card: c, score: 300 - c.easeFactor + c.lapses * 20 }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(entry => entry.card);

    if (topCards.length === 0) return [];
    const noteIds = topCards.map(c => c.noteId);
    const notes = await db.notes.where('id').anyOf(noteIds).toArray();
    const noteMap = new Map(notes.map(n => [n.id, n]));

    return topCards.map(c => {
      const note = noteMap.get(c.noteId);
      return {
        ...c,
        front: note?.fields.Front ?? 'Unknown',
        back: note?.fields.Back ?? 'Unknown',
      };
    });
  }, []);

  if (!weakCards || weakCards.length === 0) {
    return null;
  }
  if (weakCards[0].easeFactor >= 250 && weakCards[0].lapses === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold flex items-center gap-2 text-foreground mb-4">
        <AlertCircle className="w-4 h-4 text-primary" />
        Cards to work on
      </h3>
      <div className="space-y-2">
        {weakCards.map(card => {
          if (card.easeFactor >= 250 && card.lapses === 0) return null;

          return (
            <div
              key={card.id}
              className="flex items-center justify-between p-3 rounded-xl bg-primary/5 border border-primary/10"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-foreground font-sarabun w-8 text-center">{card.front}</span>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">{card.back}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Lapses: {card.lapses} • Ease: {(card.easeFactor / 100).toFixed(2)}
                  </p>
                </div>
              </div>
              <Link
                to={`/decks/${String(card.deckId)}/study`}
                className="p-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-full transition-colors"
                aria-label="Study this deck"
                title="Study this deck"
              >
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
