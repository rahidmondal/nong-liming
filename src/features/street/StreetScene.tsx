import { Check, Stamp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StreetArt, STREET_PALETTE } from './StreetArt';
import { SCENE, STREET_SIGNS, type SignTone, type StreetSign } from './streetContent';
import { ThaiGlyphs } from './ThaiGlyphs';
import type { Reading } from './thaiReading';

export const TONES: Record<SignTone, string> = {
  gold: 'bg-[#f7c66d] text-[#3b2410] border-[#9c6f1f]',
  jade: 'bg-[#27635c] text-[#fffbed] border-[#163e39]',
  plum: 'bg-[#5b3a7a] text-[#fffbed] border-[#2f1d42]',
  ivory: 'bg-[#fffbed] text-[#49305e] border-[#c9b48a]',
  red: 'bg-[#b73a32] text-[#fffbed] border-[#6e1f1a]',
  green: 'bg-[#1f6b52] text-[#fffbed] border-[#0f3d2e]',
  blue: 'bg-[#23508a] text-[#ffffff] border-[#132f55]',
  chalk: 'bg-[#2e3b33] text-[#f4f1e6] border-[#8a6a43]',
};

const SIZES: Record<StreetSign['size'], string> = {
  sm: 'text-[1.25cqw]',
  md: 'text-[1.75cqw]',
  lg: 'text-[2.3cqw]',
};

function signStatus(reading: Reading, stamped: boolean): string {
  const parts = [`${String(reading.known)} of ${String(reading.total)} letters known`];
  if (reading.readable) parts.push('readable');
  if (stamped) parts.push('stamped');
  return parts.join(', ');
}

function percent(value: number, of: number): string {
  return `${String((value / of) * 100)}%`;
}

function SignButton({
  sign,
  reading,
  stamped,
  onSelect,
}: {
  sign: StreetSign;
  reading: Reading;
  stamped: boolean;
  onSelect: (sign: StreetSign) => void;
}) {
  return (
    <button
      type="button"
      data-sign={sign.id}
      onClick={() => {
        onSelect(sign);
      }}
      className="group absolute flex flex-col items-center rounded-[0.6cqw] focus-visible:outline-[0.25cqw] focus-visible:outline-offset-[0.3cqw]"
      style={{
        left: percent(sign.box.x, SCENE.width),
        top: percent(sign.box.y, SCENE.height),
        width: percent(sign.box.w, SCENE.width),
      }}
    >
      <span className="sr-only">
        <span lang="th">{sign.thai}</span>
        {`, ${signStatus(reading, stamped)}`}
      </span>
      <span
        className={cn(
          'relative block w-full rounded-[0.5cqw] border-[0.18cqw] px-[0.5cqw] py-[0.25cqw] text-center font-bold leading-[1.6] shadow-[0_0.3cqw_0_rgba(0,0,0,0.18)] transition-transform motion-safe:group-hover:-translate-y-[0.2cqw]',
          TONES[sign.tone],
          SIZES[sign.size],
          reading.readable && 'ring-[0.25cqw] ring-[#ffd98a]',
        )}
      >
        <ThaiGlyphs glyphs={reading.glyphs} />
        {stamped && (
          <span className="absolute -right-[0.9cqw] -top-[0.9cqw] grid h-[2cqw] w-[2cqw] min-h-4 min-w-4 place-items-center rounded-full border-[0.15cqw] border-[#fffbed] bg-[#c8453b] text-[#fffbed] shadow">
            <Stamp className="h-[60%] w-[60%]" />
          </span>
        )}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'mt-[0.35cqw] inline-flex items-center gap-[0.2cqw] whitespace-nowrap rounded-full border px-[0.5cqw] text-[max(10px,0.8cqw)] font-semibold leading-[1.6] shadow-sm',
          reading.readable
            ? 'border-success/40 bg-card text-success'
            : 'border-border bg-card/95 text-muted-foreground',
        )}
      >
        {reading.readable && <Check className="h-[1.1em] w-[1.1em]" />}
        {reading.known} of {reading.total}
      </span>
    </button>
  );
}

export function StreetScene({
  readings,
  stamped,
  onSelect,
}: {
  readings: ReadonlyMap<string, Reading>;
  stamped: ReadonlySet<string>;
  onSelect: (sign: StreetSign) => void;
}) {
  return (
    <div
      className={cn(
        'overflow-x-auto overscroll-x-contain rounded-3xl border border-border shadow-sm [scrollbar-width:thin]',
        STREET_PALETTE,
      )}
      tabIndex={-1}
    >
      <div
        className="@container relative aspect-[1400/460] w-full min-w-[1080px]"
        role="group"
        aria-label="The street. Each sign is a button."
      >
        <StreetArt className="absolute inset-0 h-full w-full" />
        {STREET_SIGNS.map(sign => {
          const reading = readings.get(sign.id);
          if (!reading) return null;
          return (
            <SignButton
              key={sign.id}
              sign={sign}
              reading={reading}
              stamped={stamped.has(sign.id)}
              onSelect={onSelect}
            />
          );
        })}
      </div>
    </div>
  );
}
