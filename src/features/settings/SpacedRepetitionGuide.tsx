import { ThaiManuscriptIcon as BrainCircuit } from '@/components/ThaiIcons';
import { Clock, TrendingUp, HelpCircle } from 'lucide-react';
import { Page, PageHeader } from '@/components/Page';
import { callout, card } from '@/lib/ui';

export function SpacedRepetitionGuide() {
  return (
    <Page>
      <PageHeader back="/settings" title="How flashcard scheduling works" />

      <main className="space-y-8">
        <section className="space-y-4">
          <div className={`${callout} p-5 flex items-start gap-4`}>
            <BrainCircuit className="w-8 h-8 text-primary shrink-0 mt-1" />
            <div>
              <h2 className="text-lg font-bold text-foreground mb-1">The science of memory</h2>
              <p className="text-sm text-foreground/80 leading-relaxed">
                Nong LiMing uses <strong>Spaced Repetition (SM-2)</strong>, a scientifically proven algorithm designed
                to combat the <em>forgetting curve</em>. Instead of cramming, the app predicts exactly when you are
                about to forget a word, and tests you right beforehand to maximize long-term retention.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            What is “ease”?
          </h2>
          <div className={`${card} p-5 space-y-3`}>
            <p className="text-sm text-foreground leading-relaxed">
              Every flashcard has an internal multiplier called the <strong>Ease Factor</strong>. It starts at{' '}
              <strong>2.50</strong>. This number determines how quickly the interval between reviews grows.
            </p>
            <ul className="text-sm text-foreground/80 space-y-2 list-disc pl-4 marker:text-muted-foreground">
              <li>
                An Ease of <strong>2.50</strong> means if you wait 10 days this time, you will wait 25 days next time.
              </li>
              <li>Rating a card "Hard" or "Again" reduces the Ease (making future intervals shorter).</li>
              <li>Rating a card "Easy" increases the Ease (making future intervals much longer).</li>
            </ul>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-primary" />
            What do the buttons actually do?
          </h2>
          <div className="grid gap-3">
            <div className={`${card} p-4 flex gap-3 items-start`}>
              <span className="w-16 shrink-0 inline-block px-2 py-1 font-bold text-xs rounded-full text-center bg-destructive/10 text-destructive">
                AGAIN
              </span>
              <div>
                <p className="text-sm font-medium text-foreground mb-1">Total reset.</p>
                <p className="text-xs text-muted-foreground">
                  The card's interval drops back to 0 days (learning phase). The Ease multiplier drops significantly.
                  Use this when you go completely blank.
                </p>
              </div>
            </div>

            <div className={`${card} p-4 flex gap-3 items-start`}>
              <span className="w-16 shrink-0 inline-block px-2 py-1 font-bold text-xs rounded-full text-center bg-secondary text-secondary-foreground">
                HARD
              </span>
              <div>
                <p className="text-sm font-medium text-foreground mb-1">Small bump.</p>
                <p className="text-xs text-muted-foreground">
                  The interval slightly increases (current interval × 1.2), but the Ease multiplier drops. Use this when
                  you remember the answer, but it required heavy mental strain.
                </p>
              </div>
            </div>

            <div className={`${card} p-4 flex gap-3 items-start`}>
              <span className="w-16 shrink-0 inline-block px-2 py-1 font-bold text-xs rounded-full text-center bg-secondary text-secondary-foreground">
                GOOD
              </span>
              <div>
                <p className="text-sm font-medium text-foreground mb-1">Normal growth.</p>
                <p className="text-xs text-muted-foreground">
                  The interval multiplies by the current Ease (e.g., × 2.5). The Ease multiplier stays the same.{' '}
                  <strong>This should be your most clicked button.</strong>
                </p>
              </div>
            </div>

            <div className={`${card} p-4 flex gap-3 items-start`}>
              <span className="w-16 shrink-0 inline-block px-2 py-1 font-bold text-xs rounded-full text-center bg-secondary text-secondary-foreground">
                EASY
              </span>
              <div>
                <p className="text-sm font-medium text-foreground mb-1">Massive jump.</p>
                <p className="text-xs text-muted-foreground">
                  The interval gets a bonus multiplier (current interval × Ease × 1.3), and the Ease multiplier
                  permanently increases. Only use this for words you know natively well.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Learning and review states
          </h2>
          <div className={`${card} p-5 space-y-3`}>
            <p className="text-sm text-foreground leading-relaxed">
              When you first see a card, it is in the <strong>Learning</strong> state. It won't use the multiplier math
              yet; instead, it uses hardcoded "steps" (like 10 minutes, then 1 day).
            </p>
            <p className="text-sm text-foreground leading-relaxed">
              Once you press "Good" enough times to pass the learning steps, the card <strong>Graduates</strong> into a
              "Review" card, and the full multiplier math takes over.
            </p>
          </div>
        </section>
      </main>
    </Page>
  );
}
