import { Check } from 'lucide-react';
import { STREET_PALETTE } from '@/features/street/StreetArt';
import { TONES } from '@/features/street/StreetScene';
import { ThaiGlyphs } from '@/features/street/ThaiGlyphs';
import type { Reading } from '@/features/street/thaiReading';
import { cn } from '@/lib/utils';
import type { Place, SceneSign } from './journeyContent';
import type { PlaceId } from './journeyTypes';

function Sky({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--st-sky1)" />
          <stop offset="1" stopColor="var(--st-sky2)" />
        </linearGradient>
      </defs>
      <rect width="800" height="320" fill={`url(#${id})`} />
      <circle cx="690" cy="54" r="22" fill="var(--st-sun)" />
      <path d="M0 230Q90 150 190 200Q270 120 380 190Q470 140 560 196Q660 130 800 200V320H0Z" fill="var(--st-far)" />
    </>
  );
}

function Airport() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.4" strokeLinejoin="round">
      <path d="M440 92L520 70L540 92Z" fill="var(--st-ivory)" />
      <path d="M500 76L512 44L528 44L530 74Z" fill="var(--st-plum)" />
      <path d="M40 270V120Q400 70 760 120V270Z" fill="var(--st-concrete)" />
      <path d="M40 120Q400 70 760 120" fill="none" stroke="var(--st-jade)" strokeWidth="8" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
        <rect key={i} x={70 + i * 86} y="132" width="64" height="98" rx="4" fill="var(--st-glass)" />
      ))}
      <rect x="330" y="176" width="140" height="94" fill="var(--st-door)" />
      <path d="M400 176V270" />
      <rect y="270" width="800" height="50" fill="var(--st-ground)" />
      <path d="M0 270H800" />
      <g transform="translate(560 226)">
        <rect width="60" height="30" rx="4" fill="var(--st-plum)" />
        <rect x="8" y="-14" width="40" height="16" rx="3" fill="var(--st-gold)" />
        <circle cx="12" cy="40" r="6" fill="var(--st-trim)" />
        <circle cx="50" cy="40" r="6" fill="var(--st-trim)" />
        <path d="M60 4L76 -24" strokeWidth="3" />
      </g>
      <g transform="translate(236 230)">
        <path d="M0 40q-6-18 0-24h22q6 6 0 24z" fill="var(--st-basket)" />
        <path d="M11 16q-18-26 -4-42q8 14 4 42zM11 16q16-28 4-44q-10 16-4 44z" fill="var(--st-jade)" />
      </g>
    </g>
  );
}

function OldTown() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.4" strokeLinejoin="round">
      <path d="M300 150Q400 120 400 60Q400 120 500 150Z" fill="var(--st-jade)" />
      <path d="M320 120Q380 100 400 40Q420 100 480 120Z" fill="var(--st-red)" />
      <path d="M396 44Q400 20 400 10Q400 20 404 44Z" fill="var(--st-gold)" />
      <rect x="330" y="150" width="140" height="40" fill="var(--st-courtyard)" />
      <path d="M0 270V170H40V156H70V170H110V156H140V170H180V156H210V170H260V270Z" fill="var(--st-wood)" />
      <path d="M540 270V170H590V156H620V170H660V156H690V170H730V156H760V170H800V270Z" fill="var(--st-wood)" />
      <path d="M260 270V150H540V270H460V218Q400 178 340 218V270Z" fill="var(--st-wood)" />
      <path d="M260 150H540" strokeWidth="4" />
      {[0, 1, 2, 3, 4].map(i => (
        <path key={i} d={`M${String(30 + i * 50)} 200h28M${String(560 + i * 50)} 220h28`} strokeOpacity=".5" />
      ))}
      <rect y="270" width="800" height="16" fill="var(--st-ground)" />
      <rect y="286" width="800" height="34" fill="var(--st-glass)" />
      <path d="M40 300q20 -6 40 0M300 308q20 -6 40 0M620 300q20 -6 40 0" fill="none" strokeOpacity=".5" />
      <g transform="translate(110 236)">
        <path d="M0 34V-4" strokeWidth="4" />
        <circle cy="-22" r="26" fill="var(--st-jade)" />
      </g>
      <g transform="translate(700 236)">
        <path d="M0 34V-4" strokeWidth="4" />
        <circle cy="-22" r="22" fill="var(--st-jade)" />
      </g>
    </g>
  );
}

function Stall({ x, tone }: { x: number; tone: string }) {
  return (
    <g transform={`translate(${String(x)} 0)`}>
      <rect x="6" y="176" width="148" height="94" fill="var(--st-wall1)" />
      <path d="M0 150H160L152 182H8Z" fill={tone} />
      <path d="M0 182q10 10 20 0q10 10 20 0q10 10 20 0q10 10 20 0q10 10 20 0q10 10 20 0q10 10 20 0q10 10 20 0" fill="var(--st-ivory)" />
      <rect x="16" y="226" width="128" height="44" fill="var(--st-wood)" />
      <circle cx="44" cy="220" r="9" fill="var(--st-gold)" />
      <circle cx="66" cy="220" r="9" fill="var(--st-red)" />
      <circle cx="110" cy="220" r="9" fill="var(--st-jade)" />
    </g>
  );
}

function Market() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.4" strokeLinejoin="round">
      <path d="M0 40Q200 90 400 40Q600 90 800 40" fill="none" strokeWidth="1.6" />
      {[60, 160, 260, 360, 460, 560, 660, 760].map((x, i) => (
        <ellipse key={x} cx={x} cy={i % 2 === 0 ? 60 : 64} rx="10" ry="12" fill="var(--st-red)" />
      ))}
      <Stall x={20} tone="var(--st-red)" />
      <Stall x={220} tone="var(--st-jade)" />
      <Stall x={420} tone="var(--st-plum)" />
      <Stall x={620} tone="var(--st-gold)" />
      <rect y="270" width="800" height="50" fill="var(--st-ground)" />
      <path d="M0 270H800" />
      <path d="M200 186q-6-16 0-26q6 10 0 26zM212 186q-6-20 2-30q4 14-2 30z" fill="var(--st-steam)" strokeWidth="1.4" />
    </g>
  );
}

function PlaceArt({ place }: { place: PlaceId }) {
  return (
    <svg viewBox="0 0 800 320" aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
      <Sky id={`journey-sky-${place}`} />
      {place === 'airport' && <Airport />}
      {place === 'old-town' && <OldTown />}
      {place === 'market' && <Market />}
    </svg>
  );
}

function SceneSignLabel({ entry, reading }: { entry: SceneSign; reading: Reading }) {
  const { sign } = entry;
  return (
    <div
      className="absolute flex flex-col items-center"
      style={{ left: `${String(entry.x)}%`, top: `${String(entry.y)}%`, width: `${String(entry.w)}%` }}
    >
      <span className="sr-only">
        <span lang="th">{sign.thai}</span>
        {reading.readable
          ? `, ${sign.en}`
          : `, ${String(reading.known)} of ${String(reading.total)} letters known`}
      </span>
      <span
        className={cn(
          'block w-full rounded-[0.8cqw] border-[0.3cqw] px-[0.8cqw] py-[0.4cqw] text-center text-[3cqw] font-bold leading-[1.6] shadow-[0_0.5cqw_0_rgba(0,0,0,0.18)]',
          TONES[sign.tone],
          reading.readable && 'ring-[0.4cqw] ring-[#ffd98a]',
        )}
      >
        <ThaiGlyphs glyphs={reading.glyphs} />
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'mt-[0.6cqw] inline-flex items-center gap-[0.3cqw] whitespace-nowrap rounded-full border px-[0.8cqw] text-[max(10px,1.5cqw)] font-semibold leading-[1.6] shadow-sm',
          reading.readable ? 'border-success/40 bg-card text-success' : 'border-border bg-card/95 text-muted-foreground',
        )}
      >
        {reading.readable && <Check className="h-[1.1em] w-[1.1em]" />}
        {reading.readable ? sign.en : `${String(reading.known)} of ${String(reading.total)}`}
      </span>
    </div>
  );
}

export function PlaceScene({ place, readings }: { place: Place; readings: ReadonlyMap<string, Reading> }) {
  return (
    <div className={cn('overflow-hidden rounded-3xl border border-border shadow-sm', STREET_PALETTE)}>
      <div className="@container relative aspect-[800/320] w-full" role="group" aria-label={`${place.name}. Signs you can see.`}>
        <PlaceArt place={place.id} />
        {place.signs.map(entry => {
          const reading = readings.get(entry.sign.id);
          return reading ? <SceneSignLabel key={entry.sign.id} entry={entry} reading={reading} /> : null;
        })}
      </div>
    </div>
  );
}
