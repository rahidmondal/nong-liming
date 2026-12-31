import { Check, Circle, Stamp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ERRANDS, STREET_SIGNS } from './streetContent';
import { ThaiGlyphs } from './ThaiGlyphs';
import type { Reading } from './thaiReading';

export function ErrandList({
  done,
  active,
  onToggle,
}: {
  done: readonly string[];
  active: string | null;
  onToggle: (id: string) => void;
}) {
  return (
    <section aria-labelledby="street-errands" className="rounded-3xl border border-border bg-card p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="street-errands" className="text-xl font-bold">
          Errands
        </h2>
        <span className="text-sm text-muted-foreground">
          {done.length} of {ERRANDS.length} done
        </span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Start one, then tap the sign that answers it. It counts if you can read that sign.</p>
      <ul className="mt-4 space-y-2">
        {ERRANDS.map(errand => {
          const finished = done.includes(errand.id);
          const current = active === errand.id;
          return (
            <li
              key={errand.id}
              className={cn(
                'flex items-center gap-3 rounded-2xl border p-3',
                current ? 'border-primary bg-primary/5' : 'border-border',
              )}
            >
              {finished ? (
                <Check className="h-5 w-5 shrink-0 text-success" role="img" aria-label="Done" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-muted-foreground" role="img" aria-label="Not done" />
              )}
              <span className={cn('min-w-0 flex-1 text-sm font-medium', finished && 'text-muted-foreground line-through')}>
                {errand.prompt}
              </span>
              {!finished && (
                <button
                  type="button"
                  aria-pressed={current}
                  onClick={() => {
                    onToggle(errand.id);
                  }}
                  className={cn(
                    'shrink-0 rounded-xl px-3 py-2 text-sm font-semibold transition-colors',
                    current ? 'bg-muted text-foreground hover:bg-muted/80' : 'bg-primary/10 text-primary hover:bg-primary/15',
                  )}
                >
                  {current ? 'Stop' : 'Start'}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function StampStrip({
  stamped,
  readings,
}: {
  stamped: ReadonlySet<string>;
  readings: ReadonlyMap<string, Reading>;
}) {
  const count = STREET_SIGNS.filter(sign => stamped.has(sign.id)).length;
  return (
    <section aria-labelledby="street-stamps" className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="street-stamps" className="text-xl font-bold">
          Stamps
        </h2>
        <span className="text-sm text-muted-foreground">
          {count} / {STREET_SIGNS.length}
        </span>
      </div>
      <ul className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]" aria-label="Stamp collection">
        {STREET_SIGNS.map(sign => {
          const has = stamped.has(sign.id);
          const reading = readings.get(sign.id);
          return (
            <li
              key={sign.id}
              className={cn(
                'relative flex min-w-24 shrink-0 flex-col px-3 items-center justify-center gap-1 rounded-xl border-2 py-2 text-center',
                has ? 'border-[#c8453b] bg-[#c8453b]/10' : 'border-dashed border-border',
              )}
            >
              {has ? (
                <>
                  <Stamp className="h-4 w-4 text-[#c8453b] [.dark_&]:text-[#f2b0a8]" aria-hidden="true" />
                  <span aria-hidden="true" lang="th" className="text-lg font-bold leading-normal whitespace-nowrap">
                    {sign.thai}
                  </span>
                  <span aria-hidden="true" className="text-[11px] text-muted-foreground">
                    {sign.en}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-lg font-bold leading-normal whitespace-nowrap text-muted-foreground">
                    {reading ? <ThaiGlyphs glyphs={reading.glyphs} /> : null}
                  </span>
                  <span aria-hidden="true" className="text-[11px] text-muted-foreground">
                    {reading?.readable ? 'Ready to stamp' : 'Not yet'}
                  </span>
                </>
              )}
              <span className="sr-only">
                {has ? `${sign.thai}, ${sign.en}, stamped` : `${sign.place}, ${reading?.readable ? 'ready to stamp' : 'not stamped yet'}`}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
