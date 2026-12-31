import { ArrowRight, Stamp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Dialog } from '@/components/Dialog';
import { COURSE_ITEMS } from '@/features/guidedStudy/courseItems';
import { COURSE_DAYS, courseDayUrl } from '@/features/guidedStudy/coursePlan';
import { ListenButton } from '@/features/guidedStudy/ListenButton';
import { buttonPrimary, buttonSecondary } from '@/lib/ui';
import type { StreetSign } from './streetContent';
import { ThaiGlyphs } from './ThaiGlyphs';
import type { Reading } from './thaiReading';

export interface MissingLetter {
  id: string;
  thai: string;
  name: string;
  day: number;
}

export function missingLetters(reading: Reading): MissingLetter[] {
  return reading.missing.flatMap(id => {
    const item = COURSE_ITEMS.get(id);
    if (!item || !('symbol' in item)) return [];
    return [{ id, thai: item.symbol.thai, name: item.symbol.name, day: item.introducedDay }];
  });
}

function dayLink(day: number): string {
  const course = COURSE_DAYS.find(entry => entry.day === day);
  return course ? courseDayUrl(course) : '/course';
}

function capitalised(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function SignDialog({
  sign,
  reading,
  stamped = false,
  introduced,
  stamping = false,
  stampError = false,
  onStamp,
  onClose,
}: {
  sign: Pick<StreetSign, 'thai' | 'rom' | 'en' | 'place'> | null;
  reading: Reading | null;
  stamped?: boolean;
  introduced: ReadonlySet<string>;
  stamping?: boolean;
  stampError?: boolean;
  onStamp?: () => void;
  onClose: () => void;
}) {
  if (!sign || !reading) return null;
  const letters = missingLetters(reading);
  return (
    <Dialog
      open
      onClose={onClose}
      title={reading.readable ? capitalised(sign.en) : reading.known > 0 ? 'Almost readable' : 'Not readable yet'}
      description={
        reading.readable
          ? `You can read every letter on ${sign.place}.`
          : `You know ${String(reading.known)} of ${String(reading.total)} letters on ${sign.place}.`
      }
    >
      <div className="space-y-5">
        <div className="rounded-2xl bg-muted/60 px-4 py-5 text-center">
          <p className="text-4xl font-bold leading-normal">
            <ThaiGlyphs glyphs={reading.glyphs} />
            <span className="sr-only" lang="th">
              {sign.thai}
            </span>
          </p>
          {reading.readable && (
            <>
              <p className="mt-2 text-lg font-semibold">{sign.rom}</p>
              <p className="text-sm text-muted-foreground">means “{sign.en}”</p>
            </>
          )}
        </div>
        {reading.readable && !onStamp ? (
          <div className="space-y-3">
            <ListenButton text={sign.thai} name={sign.rom} />
            <button type="button" onClick={onClose} className={`${buttonSecondary} w-full`}>
              Keep exploring
            </button>
          </div>
        ) : reading.readable ? (
          <div className="space-y-3">
            <ListenButton text={sign.thai} name={sign.rom} />
            <button
              type="button"
              onClick={() => {
                if (!stamped && !stamping) onStamp?.();
              }}
              aria-disabled={stamped || stamping}
              className={`${buttonPrimary} w-full aria-disabled:cursor-default aria-disabled:opacity-60`}
            >
              <Stamp className="h-4 w-4" />
              {stamped ? 'Stamped in your collection' : stamping ? 'Stamping…' : 'Stamp it'}
            </button>
            {stampError && (
              <p role="alert" className="text-sm text-destructive">
                The stamp could not be saved. Please try again.
              </p>
            )}
            <p className="text-xs text-muted-foreground">A stamp counts once per sign in your practice.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-semibold">Learn these to read it</p>
            <ul className="divide-y divide-border rounded-2xl border border-border">
              {letters.map(letter => (
                <li key={letter.id} className="flex items-center gap-3 p-3">
                  <span
                    lang="th"
                    className="grid min-h-12 min-w-12 shrink-0 place-items-center rounded-xl bg-primary/10 px-2 text-xl font-bold text-primary"
                  >
                    {letter.thai}
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-medium break-words">{letter.name}</span>
                    {introduced.has(letter.id) && (
                      <span className="block text-xs text-muted-foreground">
                        Introduced. Answer it once in a review to count it.
                      </span>
                    )}
                  </span>
                  <Link
                    to={dayLink(letter.day)}
                    aria-label={`Open Day ${String(letter.day)}, which teaches ${letter.thai}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl px-2 py-2 text-sm font-semibold text-primary hover:bg-primary/10"
                  >
                    Day {letter.day}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </li>
              ))}
            </ul>
            <button type="button" onClick={onClose} className={`${buttonSecondary} w-full`}>
              Keep exploring
            </button>
          </div>
        )}
      </div>
    </Dialog>
  );
}
