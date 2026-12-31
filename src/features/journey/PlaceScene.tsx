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

function Station() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.4" strokeLinejoin="round">
      <path d="M120 270V150Q400 0 680 150V270Z" fill="var(--st-ivory)" />
      <path d="M170 270V160Q400 40 630 160V270" fill="var(--st-concrete)" />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <path key={i} d={`M${String(220 + i * 72)} 270V${String(i === 0 || i === 5 ? 150 : 110)}`} strokeOpacity=".5" />
      ))}
      <circle cx="400" cy="118" r="22" fill="var(--st-ivory)" />
      <path d="M400 118V104M400 118L410 124" />
      <rect x="0" y="170" width="120" height="100" fill="var(--st-wall2)" />
      <rect x="680" y="170" width="120" height="100" fill="var(--st-wall2)" />
      <g transform="translate(210 218)">
        {[0, 1, 2, 3].map(i => (
          <g key={i} transform={`translate(${String(i * 96)} 0)`}>
            <rect width="90" height="40" rx="6" fill="var(--st-plum)" />
            <rect x="8" y="8" width="16" height="12" rx="2" fill="var(--st-window)" />
            <rect x="32" y="8" width="16" height="12" rx="2" fill="var(--st-window)" />
            <rect x="56" y="8" width="16" height="12" rx="2" fill="var(--st-window)" />
          </g>
        ))}
      </g>
      <rect y="262" width="800" height="58" fill="var(--st-ground)" />
      <path d="M0 270H800M0 292H800" />
    </g>
  );
}

function Shophouse({ x, tone }: { x: number; tone: string }) {
  return (
    <g transform={`translate(${String(x)} 0)`}>
      <rect y="90" width="150" height="180" fill={tone} />
      {[0, 1, 2].map(i => (
        <rect key={i} x={14 + i * 46} y="106" width="30" height="40" rx="3" fill="var(--st-window)" />
      ))}
      <rect x="10" y="160" width="130" height="30" rx="3" fill="var(--st-gold)" />
      <rect x="20" y="206" width="110" height="64" fill="var(--st-door)" />
    </g>
  );
}

function Yaowarat() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.4" strokeLinejoin="round">
      <Shophouse x={10} tone="var(--st-wall1)" />
      <Shophouse x={170} tone="var(--st-wall2)" />
      <Shophouse x={460} tone="var(--st-wall2)" />
      <Shophouse x={630} tone="var(--st-wall1)" />
      <path d="M330 270V60H440V270" fill="var(--st-red)" />
      <path d="M318 60H452L440 40H330Z" fill="var(--st-gold)" />
      <path d="M0 30Q200 80 400 30Q600 80 800 30" fill="none" strokeWidth="1.6" />
      {[40, 120, 200, 280, 360, 440, 520, 600, 680, 760].map((x, i) => (
        <g key={x} transform={`translate(${String(x)} ${String(i % 2 === 0 ? 50 : 56)})`}>
          <ellipse rx="12" ry="14" fill="var(--st-red)" />
          <rect x="-6" y="-17" width="12" height="4" fill="var(--st-gold)" />
          <rect x="-6" y="13" width="12" height="4" fill="var(--st-gold)" />
        </g>
      ))}
      <rect y="270" width="800" height="50" fill="var(--st-road)" />
      <path d="M0 270H800" />
      <path d="M560 250q-6-16 0-26q6 10 0 26zM574 250q-6-20 2-30q4 14-2 30z" fill="var(--st-steam)" strokeWidth="1.4" />
    </g>
  );
}

function Palm({ x, h }: { x: number; h: number }) {
  return (
    <g transform={`translate(${String(x)} 270)`}>
      <path d={`M0 0Q8 ${String(-h / 2)} 4 ${String(-h)}`} stroke="var(--st-wood)" strokeWidth="9" fill="none" />
      <g transform={`translate(4 ${String(-h)})`} fill="var(--st-jade)">
        <path d="M0 0Q-30 -20 -60 6Q-30 -6 0 0Z" />
        <path d="M0 0Q30 -20 60 6Q30 -6 0 0Z" />
        <path d="M0 0Q-14 -34 -40 -40Q-16 -20 0 0Z" />
        <path d="M0 0Q14 -34 40 -40Q16 -20 0 0Z" />
      </g>
    </g>
  );
}

function BahtBus({ x }: { x: number }) {
  return (
    <g transform={`translate(${String(x)} 206)`}>
      <rect width="150" height="44" rx="6" fill="var(--st-glass)" />
      <path d="M150 12H190L206 32V58H150Z" fill="var(--st-glass)" />
      <path d="M160 18H186L196 32H160Z" fill="var(--st-window)" />
      <rect x="0" y="-12" width="150" height="14" rx="4" fill="var(--st-plum)" />
      <path d="M10 44V10H140V44" fill="none" strokeOpacity=".6" />
      <rect y="44" width="206" height="14" fill="var(--st-plum)" />
      <circle cx="36" cy="62" r="11" fill="var(--st-trim)" />
      <circle cx="176" cy="62" r="11" fill="var(--st-trim)" />
    </g>
  );
}

function BusStop() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.4" strokeLinejoin="round">
      <rect x="0" y="150" width="200" height="120" fill="var(--st-wall1)" />
      <rect x="24" y="176" width="60" height="94" fill="var(--st-door)" />
      <rect x="110" y="176" width="70" height="50" rx="4" fill="var(--st-window)" />
      <path d="M260 150H560L540 130H280Z" fill="var(--st-red)" />
      <path d="M290 150V262M530 150V262" strokeWidth="5" />
      <rect x="320" y="222" width="180" height="12" rx="3" fill="var(--st-wood)" />
      <path d="M340 234V262M480 234V262" strokeWidth="4" />
      <rect x="600" y="150" width="200" height="120" fill="var(--st-wall2)" />
      <rect x="630" y="186" width="140" height="84" fill="var(--st-door)" />
      <rect y="262" width="800" height="58" fill="var(--st-road)" />
      <path d="M0 262H800" />
      <path d="M40 296h60M180 296h60M320 296h60M460 296h60M600 296h60M740 296h60" stroke="var(--st-line)" strokeWidth="5" />
      <BahtBus x={250} />
      <Palm x={226} h={130} />
      <Palm x={580} h={150} />
    </g>
  );
}

function Hotel() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.4" strokeLinejoin="round">
      <rect x="0" y="60" width="800" height="210" fill="var(--st-wall1)" />
      <path d="M0 60H800" strokeWidth="4" />
      <rect x="240" y="138" width="320" height="22" fill="var(--st-gold)" />
      <rect x="220" y="160" width="360" height="62" rx="6" fill="var(--st-wood)" />
      <rect x="220" y="222" width="360" height="48" fill="var(--st-basket)" />
      <g transform="translate(400 194)">
        <circle r="10" fill="var(--st-gold)" />
        <path d="M0 -10V-18" />
      </g>
      <rect x="610" y="150" width="70" height="120" fill="var(--st-door)" />
      <rect x="690" y="150" width="70" height="120" fill="var(--st-door)" />
      <path d="M680 150V270" />
      <path d="M380 20V60M300 36Q380 50 460 36" fill="none" />
      <circle cx="380" cy="36" r="6" fill="var(--st-trim)" />
      {[0, 1, 2].map(i => (
        <rect key={i} x={30 + i * 60} y="96" width="44" height="40" rx="3" fill="var(--st-glass)" />
      ))}
      <rect y="270" width="800" height="50" fill="var(--st-courtyard)" />
      <path d="M0 270H800M100 270L60 320M260 270L240 320M420 270V320M580 270L600 320M740 270L780 320" strokeOpacity=".5" />
      <g transform="translate(120 230)">
        <path d="M0 40q-6-18 0-24h22q6 6 0 24z" fill="var(--st-basket)" />
        <path d="M11 16q-18-26 -4-42q8 14 4 42zM11 16q16-28 4-44q-10 16-4 44z" fill="var(--st-jade)" />
      </g>
    </g>
  );
}

function BeachRoad() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.4" strokeLinejoin="round">
      <rect x="520" y="180" width="280" height="60" fill="var(--st-glass)" />
      <path d="M540 200q14 -6 28 0M620 214q14 -6 28 0M700 196q14 -6 28 0" fill="none" strokeOpacity=".5" />
      <path d="M520 240H800V270H520Z" fill="var(--st-courtyard)" />
      <path d="M0 270V120H150V270Z" fill="var(--st-wall2)" />
      <path d="M150 270V140H300V270Z" fill="var(--st-wall1)" />
      <path d="M300 270V130H500V270Z" fill="var(--st-wall2)" />
      <rect x="20" y="190" width="110" height="80" fill="var(--st-door)" />
      <rect x="170" y="196" width="110" height="74" fill="var(--st-door)" />
      <rect x="320" y="200" width="160" height="70" fill="var(--st-door)" />
      <path d="M150 140H300L290 128H160Z" fill="var(--st-red)" />
      <g transform="translate(600 200)">
        <path d="M0 40V-30" strokeWidth="3" />
        <path d="M-40 -20Q0 -60 40 -20Z" fill="var(--st-red)" />
      </g>
      <rect y="270" width="800" height="50" fill="var(--st-road)" />
      <path d="M0 270H800" />
      <path d="M40 296h60M180 296h60M320 296h60M460 296h60M600 296h60M740 296h60" stroke="var(--st-line)" strokeWidth="5" />
      <Palm x={516} h={160} />
      <Palm x={760} h={140} />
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
      {place === 'station' && <Station />}
      {place === 'yaowarat' && <Yaowarat />}
      {place === 'bus-stop' && <BusStop />}
      {place === 'hotel' && <Hotel />}
      {place === 'beach-road' && <BeachRoad />}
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
