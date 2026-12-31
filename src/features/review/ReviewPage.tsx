import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThaiManuscriptIcon } from '@/components/ThaiIcons';
import { db } from '@/lib/db';
import { dueItemsFrom } from '@/features/guidedStudy/itemMemory';
import { reviewLabel } from '@/features/guidedStudy/reviewMission';
import { useLocalDateKey } from '@/hooks/useLocalDateKey';

function nextDueLabel(due: number | undefined): string {
  if (due === undefined) return '';
  return new Date(due).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

export function ReviewPage() {
  const dateKey = useLocalDateKey();
  const data = useLiveQuery(async () => {
    try {
      const now = new Date();
      const [items, decks, cardsDue] = await Promise.all([
        db.itemMemory.toArray(),
        db.decks.count(),
        db.cards.where('nextReview').belowOrEqual(now).count(),
      ]);
      const due = dueItemsFrom(items, now).length;
      const later = items.filter(item => item.due > now.getTime()).sort((a, b) => a.due - b.due)[0]?.due;
      return { introduced: items.length, due, later, decks, cardsDue, error: false };
    } catch {
      return { introduced: 0, due: 0, later: undefined, decks: 0, cardsDue: 0, error: true };
    }
  }, [dateKey]);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pb-10">
      <header className="py-6">
        <h1 className="text-3xl font-bold tracking-tight">Review</h1>
        <p className="text-muted-foreground mt-1">Bring back what you learned, just before you would forget it.</p>
      </header>
      {!data ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading your reviews…
        </p>
      ) : (
        <main className="space-y-6">
          {data.error && (
            <p role="alert" className="rounded-2xl border border-destructive/30 p-4 text-sm text-destructive">
              Your reviews could not be loaded. Reload the page to try again.
            </p>
          )}
          <section
            aria-label="From your course"
            className="rounded-[2rem] bg-feature text-feature-foreground p-6 sm:p-8 shadow-xl"
          >
            <span className="rounded-full bg-feature-foreground/10 px-3 py-1.5 text-xs font-semibold tracking-wide">
              FROM YOUR COURSE
            </span>
            {data.due > 0 ? (
              <>
                <h2 className="mt-6 text-2xl sm:text-3xl font-bold leading-tight">
                  {data.due} {data.due === 1 ? 'item is' : 'items are'} due
                </h2>
                <p className="mt-2 text-feature-muted leading-relaxed">
                  Letters, phrases and rules from your lessons, mixed together.
                </p>
                <Link
                  id="review-start"
                  to="/review/today"
                  className="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-feature-action text-feature-action-foreground px-5 py-4 font-bold hover:bg-white transition-colors"
                >
                  <RotateCcw className="w-5 h-5" />
                  {reviewLabel(data.due)}
                  <ArrowRight className="w-5 h-5 ml-auto" />
                </Link>
              </>
            ) : data.introduced > 0 ? (
              <>
                <h2 className="mt-6 text-2xl sm:text-3xl font-bold leading-tight">All caught up</h2>
                <p className="mt-2 text-feature-muted leading-relaxed">
                  {data.later
                    ? `Your next review is due on ${nextDueLabel(data.later)}.`
                    : 'Nothing is waiting for you right now.'}
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-6 text-2xl sm:text-3xl font-bold leading-tight">Nothing to review yet</h2>
                <p className="mt-2 text-feature-muted leading-relaxed">
                  Finish a lesson and what it teaches comes back here for review.
                </p>
                <Link to="/course" className="mt-5 inline-flex items-center gap-2 font-semibold underline">
                  Open your course
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </section>
          <section aria-label="Your flashcards" className="space-y-3">
            <div>
              <h2 className="text-xl font-bold">Your flashcards</h2>
              <p className="text-sm text-muted-foreground">
                Your own decks and imported Anki decks, on their own schedule.
              </p>
            </div>
            <Link
              id="nav-flashcards"
              to="/decks"
              className="flex items-center gap-4 p-5 rounded-2xl border border-border bg-card hover:border-primary transition-colors"
            >
              <ThaiManuscriptIcon className="w-9 h-9 text-primary shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-bold">Open your flashcards</span>
                <span className="block text-xs text-muted-foreground mt-1">
                  {data.decks === 0
                    ? 'No decks yet. Create one or import from Anki.'
                    : `${String(data.decks)} ${data.decks === 1 ? 'deck' : 'decks'} · ${String(data.cardsDue)} ${data.cardsDue === 1 ? 'card' : 'cards'} ready`}
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </Link>
          </section>
        </main>
      )}
    </div>
  );
}
