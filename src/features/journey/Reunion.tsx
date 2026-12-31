import { ArrowRight, Check, PartyPopper } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PhraseAudio } from '@/features/guidedStudy/ListenButton';
import { shortMeaning } from '@/features/guidedStudy/courseMissions';
import { ThaiGlyphs } from '@/features/street/ThaiGlyphs';
import { readText } from '@/features/street/thaiReading';
import { buttonPrimary, card } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { REUNION_MENU, REUNION_PANELS, THANK_YOU } from './journeyContent';
import { phraseOf } from './journeyQuestions';
import { NongLiMing } from './NongLiMing';
import { Prologue } from './Prologue';

export interface JourneyStats {
  cities: number;
  earned: number;
  jobs: number;
  signsRead: number;
  signsTotal: number;
}

type Step = 'story' | 'menu' | 'done';

function MenuReading({
  known,
  saving,
  error,
  onFinish,
}: {
  known: ReadonlySet<string>;
  saving: boolean;
  error: boolean;
  onFinish: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  const dishes = REUNION_MENU.map(thai => ({ thai, phrase: phraseOf(thai), reading: readText(thai, known) }));
  const readable = dishes.filter(dish => dish.reading.readable).length;
  const lettersKnown = dishes.reduce((total, dish) => total + dish.reading.known, 0);
  const letters = dishes.reduce((total, dish) => total + dish.reading.total, 0);
  return (
    <section aria-labelledby="reunion-menu" className={cn(card, 'mx-auto max-w-2xl space-y-4 p-4 sm:p-6')}>
      <div className="flex items-center gap-3">
        <NongLiMing outfit="host" className="h-14 w-14 shrink-0" />
        <div className="min-w-0">
          <h2 id="reunion-menu" ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
            Read the family menu
          </h2>
          <p className="text-sm text-muted-foreground">Letters you know are clear. Letters you have not learned yet are faded.</p>
        </div>
      </div>
      <p className="rounded-2xl bg-primary/10 p-3 text-sm font-semibold text-primary" aria-live="polite">
        You can read {readable} of {dishes.length} dishes. You know {lettersKnown} of {letters} letters on this menu.
      </p>
      <ul className="grid gap-3 rounded-3xl border-4 border-[#a8673c]/30 bg-[#fffbed] p-4 text-[#49305e] dark:bg-card dark:text-foreground sm:grid-cols-2">
        {dishes.map(dish => (
          <li key={dish.thai} className="space-y-1 rounded-2xl p-2">
            <p className="text-2xl font-bold leading-normal">
              <ThaiGlyphs glyphs={dish.reading.glyphs} />
              <span className="sr-only" lang="th">
                {dish.thai}
              </span>
            </p>
            {dish.reading.readable && dish.phrase ? (
              <p className="flex items-center gap-1.5 text-sm font-semibold text-success">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                {dish.phrase.rom}: {shortMeaning(dish.phrase.en)}
              </p>
            ) : (
              <p className="text-sm opacity-80">
                {dish.reading.known} of {dish.reading.total} letters known
              </p>
            )}
            {dish.phrase && <PhraseAudio thai={dish.thai} romanization={dish.phrase.rom} />}
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          Your journey could not be saved. Please try again.
        </p>
      )}
      <button type="button" className={cn(buttonPrimary, 'w-full')} disabled={saving} onClick={onFinish}>
        {saving ? 'Saving…' : 'Finish the journey'}
        <ArrowRight className="h-4 w-4" />
      </button>
    </section>
  );
}

function JourneyComplete({ stats, onBack }: { stats: JourneyStats; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  const rows: [string, string][] = [
    ['Cities visited', String(stats.cities)],
    ['Baht earned', `${stats.earned.toLocaleString('en-US')} baht`],
    ['Different jobs done', String(stats.jobs)],
    ['Signs you can read', `${String(stats.signsRead)} of ${String(stats.signsTotal)}`],
  ];
  return (
    <section aria-labelledby="journey-complete" className={cn(card, 'mx-auto max-w-2xl space-y-5 p-4 text-center sm:p-6')}>
      <NongLiMing outfit="host" label="Nong LiMing in his cook’s apron" className="mx-auto h-28 w-28" />
      <div>
        <h2
          id="journey-complete"
          ref={heading}
          tabIndex={-1}
          className="inline-flex items-center gap-2 text-2xl font-bold outline-none"
        >
          <PartyPopper className="h-6 w-6 text-primary" aria-hidden="true" />
          Journey complete
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">From New York to Chiang Mai, Bangkok and Pattaya.</p>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-left">
        {rows.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-muted/60 p-3">
            <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
            <dd className="text-lg font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <blockquote className="space-y-3 rounded-2xl bg-primary/10 p-4 text-left">
        <p>{THANK_YOU.text}</p>
        <p>
          <span lang="th" className="text-lg font-bold">
            {THANK_YOU.phrase.thai}
          </span>{' '}
          <span className="font-semibold">{THANK_YOU.phrase.rom}</span>
          <span className="text-muted-foreground">: {THANK_YOU.phrase.en}</span>
        </p>
        <PhraseAudio thai={THANK_YOU.phrase.thai} romanization={THANK_YOU.phrase.rom} />
        <footer className="text-sm font-semibold">Nong LiMing</footer>
      </blockquote>
      <p className="text-sm text-muted-foreground">Jobs in Pattaya still pay every day, and you can visit the restaurant again.</p>
      <button type="button" className={cn(buttonPrimary, 'w-full')} onClick={onBack}>
        Back to Pattaya
        <ArrowRight className="h-4 w-4" />
      </button>
    </section>
  );
}

export function Reunion({
  known,
  stats,
  onFinish,
  onBack,
}: {
  known: ReadonlySet<string>;
  stats: JourneyStats;
  onFinish: () => Promise<boolean>;
  onBack: () => void;
}) {
  const [step, setStep] = useState<Step>('story');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const lock = useRef(false);

  const finish = async () => {
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    setError(false);
    try {
      if (await onFinish()) setStep('done');
      else setError(true);
    } finally {
      lock.current = false;
      setSaving(false);
    }
  };

  if (step === 'story')
    return (
      <Prologue
        key="reunion"
        panels={REUNION_PANELS}
        title="The reunion"
        doneLabel="Read the menu"
        onDone={() => {
          setStep('menu');
        }}
      />
    );
  if (step === 'menu') return <MenuReading known={known} saving={saving} error={error} onFinish={() => void finish()} />;
  return <JourneyComplete stats={stats} onBack={onBack} />;
}
