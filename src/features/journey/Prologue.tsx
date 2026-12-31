import { ArrowRight, Plane } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PhraseAudio } from '@/features/guidedStudy/ListenButton';
import { buttonPrimary, buttonSecondary, card } from '@/lib/ui';
import { cn } from '@/lib/utils';
import type { PanelScene, ProloguePanel } from './journeyContent';
import { NongLiMing } from './NongLiMing';

const NIGHT = new Set<PanelScene>(['festival', 'meet', 'words', 'promise']);

function Lanterns() {
  return (
    <g>
      <path d="M0 26Q80 52 160 26Q240 52 320 26" stroke="#f3ead2" strokeWidth="1.2" fill="none" />
      {[20, 60, 100, 140, 180, 220, 260, 300].map((x, i) => (
        <g key={x} transform={`translate(${String(x)} ${String(i % 2 === 0 ? 36 : 40)})`}>
          <ellipse rx="8" ry="10" fill="#d63a2f" />
          <rect x="-4" y="-12" width="8" height="3" fill="#e8b84a" />
          <rect x="-4" y="9" width="8" height="3" fill="#e8b84a" />
        </g>
      ))}
    </g>
  );
}

function Skyline() {
  return (
    <path
      d="M0 180V120H24V96H44V130H70V80H86V60H96V80H110V136H140V104H170V140H196V90H214V70H224V90H236V130H262V110H290V126H320V180Z"
      fill="#2c2240"
    />
  );
}

function Train({ y }: { y: number }) {
  return (
    <g transform={`translate(0 ${String(y)})`} stroke="#49305e" strokeWidth="1.6" strokeLinejoin="round">
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(${String(20 + i * 98)} 0)`}>
          <rect width="92" height="40" rx="6" fill="#23508a" />
          <rect y="26" width="92" height="5" fill="#fffbed" />
          {[0, 1, 2, 3].map(w => (
            <rect key={w} x={8 + w * 21} y="7" width="14" height="13" rx="2" fill="#ffd98a" />
          ))}
          <circle cx="18" cy="44" r="5" fill="#2c2240" />
          <circle cx="74" cy="44" r="5" fill="#2c2240" />
        </g>
      ))}
      <path d="M0 50H320" strokeWidth="2.4" />
    </g>
  );
}

function TrainArt({ scene }: { scene: PanelScene }) {
  const night = scene === 'train-night';
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill={night ? '#1d1530' : scene === 'train-board' ? '#f6b98a' : '#cde6f0'} />
      {night ? (
        <g fill="#f3ead2">
          <circle cx="250" cy="40" r="14" />
          <circle cx="40" cy="30" r="1.4" />
          <circle cx="120" cy="50" r="1.2" />
          <circle cx="190" cy="24" r="1.6" />
        </g>
      ) : (
        <circle cx={scene === 'train-board' ? 70 : 250} cy={scene === 'train-board' ? 96 : 44} r="20" fill="#ffd98a" />
      )}
      {scene === 'train-dawn' ? (
        <path
          d="M0 120V84H22V60H40V92H64V40H80V92H104V70H128V96H156V52H170V96H196V76H222V100H250V64H268V100H292V82H320V120Z"
          fill="#8aa0b8"
        />
      ) : (
        <path d="M0 116Q60 70 120 104Q190 64 250 100Q290 84 320 98V120H0Z" fill={night ? '#2c2240' : '#2f7d6d'} />
      )}
      <rect y="116" width="320" height="64" fill={night ? '#2c2240' : '#8a6a43'} />
      <Train y={84} />
    </svg>
  );
}

function SceneArt({ scene }: { scene: PanelScene }) {
  if (scene.startsWith('train-')) return <TrainArt scene={scene} />;
  if (NIGHT.has(scene))
    return (
      <svg viewBox="0 0 320 180" aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        <rect width="320" height="180" fill="#1d1530" />
        <g fill="#f3ead2">
          <circle cx="40" cy="70" r="1.4" />
          <circle cx="130" cy="60" r="1.2" />
          <circle cx="250" cy="72" r="1.6" />
          <circle cx="290" cy="56" r="1.2" />
        </g>
        <Skyline />
        <Lanterns />
        {scene === 'festival' && (
          <g fill="#e8b84a">
            {[30, 90, 150, 210, 270].map(x => (
              <rect key={x} x={x} y={150 + (x % 3) * 6} width="4" height="4" transform={`rotate(30 ${String(x)} 150)`} />
            ))}
          </g>
        )}
      </svg>
    );
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill={scene === 'booking' ? '#cde6f0' : '#fde7c8'} />
      {scene === 'landing' && (
        <>
          <circle cx="250" cy="56" r="20" fill="#ffd98a" />
          <path d="M0 140Q60 70 120 120Q180 60 240 116Q280 90 320 120V180H0Z" fill="#2f7d6d" />
          <path d="M0 160Q90 130 180 150Q260 140 320 150V180H0Z" fill="#27635c" />
        </>
      )}
      {scene === 'booking' && (
        <>
          <ellipse cx="60" cy="50" rx="30" ry="10" fill="#ffffff" />
          <ellipse cx="250" cy="130" rx="40" ry="12" fill="#ffffff" />
          <g transform="translate(150 86) rotate(-8)">
            <rect x="-70" y="-30" width="140" height="60" rx="8" fill="#fffbed" stroke="#49305e" strokeWidth="2" />
            <path d="M30 -30V30" stroke="#49305e" strokeDasharray="4 4" />
            <text x="-62" y="-8" fontSize="10" fill="#49305e" fontWeight="bold">
              NEW YORK
            </text>
            <text x="-62" y="16" fontSize="14" fill="#c8453b" fontWeight="bold">
              CHIANG MAI
            </text>
          </g>
        </>
      )}
    </svg>
  );
}

function PanelPicture({ scene }: { scene: PanelScene }) {
  const avatar = scene === 'meet' || scene === 'words' || scene === 'promise';
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl">
      <SceneArt scene={scene} />
      {avatar && (
        <NongLiMing
          outfit="festival"
          label="Nong LiMing in a red festival jacket"
          className="absolute bottom-0 left-1/2 h-[82%] -translate-x-1/2"
        />
      )}
      {scene === 'landing' && (
        <Plane className="absolute left-[18%] top-[22%] h-[22%] w-[22%] rotate-[20deg] text-[#49305e]" aria-hidden="true" />
      )}
    </div>
  );
}

export function Prologue({
  panels,
  title,
  doneLabel,
  onDone,
}: {
  panels: ProloguePanel[];
  title: string;
  doneLabel: string;
  onDone: () => void;
}) {
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = panels[step];

  useEffect(() => {
    heading.current?.focus();
  }, []);

  const last = step === panels.length - 1;
  return (
    <section aria-labelledby="prologue-title" className={cn(card, 'mx-auto max-w-2xl overflow-hidden p-4 sm:p-6')}>
      <div className="flex items-center justify-between gap-3">
        <h2 id="prologue-title" ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
          {title}
        </h2>
        <button type="button" className="text-sm font-semibold text-primary hover:underline" onClick={onDone}>
          Skip the story
        </button>
      </div>
      <button
        type="button"
        className="mt-4 block w-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        onClick={() => {
          if (last) onDone();
          else setStep(step + 1);
        }}
        aria-label={last ? doneLabel : 'Next part of the story'}
      >
        <PanelPicture scene={panel.scene} />
      </button>
      <p className="mt-4 text-base leading-relaxed" aria-live="polite">
        {panel.text}
      </p>
      {panel.phrases && (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {panel.phrases.map(phrase => (
            <li key={phrase.thai} className="rounded-2xl bg-muted/60 p-4">
              <p lang="th" className="text-2xl font-bold leading-normal">
                {phrase.thai}
              </p>
              <p className="mt-1 font-semibold">{phrase.rom}</p>
              <p className="text-sm text-muted-foreground">{phrase.en}</p>
              <div className="mt-3">
                <PhraseAudio thai={phrase.thai} romanization={phrase.rom} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="flex gap-1.5" aria-label={`Part ${String(step + 1)} of ${String(panels.length)}`} role="img">
          {panels.map((entry, i) => (
            <span
              key={entry.scene}
              className={cn('h-2 w-2 rounded-full', i === step ? 'bg-primary' : 'bg-muted-foreground/30')}
            />
          ))}
        </div>
        <div className="flex gap-2">
          {step > 0 && (
            <button
              type="button"
              className={buttonSecondary}
              onClick={() => {
                setStep(step - 1);
              }}
            >
              Back
            </button>
          )}
          <button
            type="button"
            className={buttonPrimary}
            onClick={() => {
              if (last) onDone();
              else setStep(step + 1);
            }}
          >
            {last ? doneLabel : 'Next'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
