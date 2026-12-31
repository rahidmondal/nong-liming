import { useLiveQuery } from 'dexie-react-hooks';
import { X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Page, PageHeader } from '@/components/Page';
import { db } from '@/lib/db';
import { feedbackRight, feedbackWrong, iconButton } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { Postcard } from './Postcard';
import { SignDialog } from './SignDialog';
import { ERRANDS, STREET_SIGNS, type StreetSign } from './streetContent';
import { StreetIntro } from './StreetIntro';
import { ErrandList, StampStrip } from './StreetPanels';
import { checkErrand, loadErrands, saveErrands, stampedSignIds, stampSign } from './streetProgress';
import { StreetScene } from './StreetScene';
import { knownItemIds, readText, type Reading } from './thaiReading';

interface Feedback {
  right: boolean;
  text: string;
}

export function StreetPage() {
  const data = useLiveQuery(async () => {
    try {
      return { items: await db.itemMemory.where('id').startsWith('sym:').toArray(), error: false };
    } catch {
      return { items: [], error: true };
    }
  });
  const stampData = useLiveQuery(async () => {
    try {
      return { stamps: await db.practiceActivities.where('kind').equals('street').toArray(), error: false };
    } catch {
      return { stamps: [], error: true };
    }
  });
  const known = useMemo(() => knownItemIds(data?.items ?? []), [data?.items]);
  const introduced = useMemo(() => new Set((data?.items ?? []).map(row => row.id)), [data?.items]);
  const readings = useMemo(
    () => new Map<string, Reading>(STREET_SIGNS.map(sign => [sign.id, readText(sign.thai, known)])),
    [known],
  );
  const stamped = useMemo(() => stampedSignIds(stampData?.stamps ?? []), [stampData?.stamps]);
  const [open, setOpen] = useState<StreetSign | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>(loadErrands);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [stamping, setStamping] = useState(false);
  const [stampError, setStampError] = useState(false);
  const [justStamped, setJustStamped] = useState<ReadonlySet<string>>(new Set());
  const lock = useRef(false);
  const errand = ERRANDS.find(entry => entry.id === active) ?? null;
  const readable = STREET_SIGNS.filter(sign => readings.get(sign.id)?.readable).length;
  const allStamped = new Set([...stamped, ...justStamped]);

  const select = (sign: StreetSign) => {
    if (!errand) {
      setStampError(false);
      setOpen(sign);
      return;
    }
    const result = checkErrand(errand, sign.id, readings.get(sign.id)?.readable ?? false);
    if (result === 'done') {
      const next = [...new Set([...done, errand.id])];
      setDone(next);
      saveErrands(next);
      setActive(null);
      setFeedback({ right: true, text: `Found it! ${sign.thai} (${sign.rom}) means “${sign.en}”.` });
    } else if (result === 'unreadable') {
      setFeedback({ right: false, text: 'You can’t read that sign yet. An errand counts once you can read the sign.' });
    } else {
      setFeedback({ right: false, text: `That sign says ${sign.thai} (${sign.rom}), “${sign.en}”. Try another.` });
    }
  };

  const revealScene = () => {
    try {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('street-scene')?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    } catch {
      return;
    }
  };

  const stamp = async () => {
    if (!open || lock.current) return;
    lock.current = true;
    setStamping(true);
    setStampError(false);
    try {
      await stampSign(open);
      setJustStamped(current => new Set([...current, open.id]));
    } catch {
      setStampError(true);
    } finally {
      lock.current = false;
      setStamping(false);
    }
  };

  return (
    <Page wide className="max-w-7xl">
      <PageHeader
        title="Thai street"
        back="/practice"
        description="Every sign here is real Thai. The letters you know come into focus."
      />
      <main className="space-y-6">
        {[data, stampData].some(query => query?.error) && (
          <p role="alert" className="rounded-2xl border border-destructive/30 p-4 text-sm text-destructive">
            Your letters could not be loaded. Reload the page to try again.
          </p>
        )}
        {data && known.size === 0 && <StreetIntro />}
        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <Postcard known={known} />
          <ErrandList
            done={done}
            active={active}
            onToggle={id => {
              setFeedback(null);
              const starting = active !== id;
              setActive(starting ? id : null);
              if (starting) revealScene();
            }}
          />
        </div>
        <section aria-labelledby="street-scene" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="street-scene" className="text-xl font-bold">
              The street
            </h2>
            <span className="text-sm text-muted-foreground">
              {readable} of {STREET_SIGNS.length} signs readable
            </span>
          </div>
          {errand && (
            <div className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-3">
              <p className="min-w-0 flex-1 text-sm">
                <span className="font-semibold">Errand:</span> {errand.prompt}
                {/[?.!]$/.test(errand.prompt) ? ' ' : '. '}Tap the sign.
              </p>
              <button
                type="button"
                aria-label="Stop the errand"
                className={iconButton}
                onClick={() => {
                  setActive(null);
                  setFeedback(null);
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          <div aria-live="polite">
            {feedback && (
              <p className={cn('rounded-2xl border p-3 text-sm', feedback.right ? feedbackRight : feedbackWrong)}>
                {feedback.text}
              </p>
            )}
          </div>
          <StreetScene readings={readings} stamped={allStamped} onSelect={select} />
          <p className="text-xs text-muted-foreground sm:hidden">Swipe sideways to walk along the street.</p>
        </section>
        <StampStrip stamped={allStamped} readings={readings} />
      </main>
      <SignDialog
        sign={open}
        reading={open ? (readings.get(open.id) ?? null) : null}
        stamped={open ? allStamped.has(open.id) : false}
        introduced={introduced}
        stamping={stamping}
        stampError={stampError}
        onStamp={() => void stamp()}
        onClose={() => {
          setOpen(null);
        }}
      />
    </Page>
  );
}
