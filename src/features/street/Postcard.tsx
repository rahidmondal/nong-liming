import { PartyPopper } from 'lucide-react';
import { useMemo } from 'react';
import { ListenButton } from '@/features/guidedStudy/ListenButton';
import { cn } from '@/lib/utils';
import { POSTCARD } from './streetContent';
import { ThaiGlyphs } from './ThaiGlyphs';
import { readText } from './thaiReading';

export function postcardProgress(known: ReadonlySet<string>) {
  const lines = POSTCARD.lines.map(line => line.map(word => ({ word, reading: readText(word.thai, known) })));
  const words = lines.flat();
  const read = words.filter(entry => entry.reading.readable).length;
  return { lines, read, total: words.length, done: read === words.length };
}

export function Postcard({ known }: { known: ReadonlySet<string> }) {
  const knownKey = [...known].sort().join('|');
  const { lines, read, total, done } = useMemo(() => postcardProgress(new Set(knownKey.split('|'))), [knownKey]);
  const message = POSTCARD.lines.map(line => line.map(word => word.thai).join('')).join(' ');
  return (
    <section
      aria-labelledby="street-postcard"
      className="relative overflow-hidden rounded-3xl border border-border bg-[#fffaf0] text-[#2c2825] shadow-sm [.dark_&]:bg-card [.dark_&]:text-card-foreground"
    >
      <div className="h-2 bg-[repeating-linear-gradient(135deg,#c8453b_0_14px,#fffaf0_14px_22px,#23508a_22px_36px,#fffaf0_36px_44px)]" />
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="street-postcard" className="text-xl font-bold">
              A postcard from a friend
            </h2>
            <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
              {done ? 'You can read all of it.' : `${String(read)} of ${String(total)} words readable`}
            </p>
          </div>
          <div
            aria-hidden="true"
            className="grid h-16 w-14 shrink-0 rotate-3 place-items-center rounded-md border-2 border-dashed border-[#c8453b]/60 bg-[#f7c66d]/30 text-center text-[10px] font-bold leading-tight text-[#8a2f28] [.dark_&]:text-[#f2b0a8]"
          >
            <span lang="th" className="text-base">
              ไทย
            </span>
          </div>
        </div>
        <div className="mt-4 space-y-3 border-l-2 border-[#c8453b]/30 pl-4">
          {lines.map((line, l) => (
            <p key={l} className="flex flex-wrap items-start gap-x-1 gap-y-2">
              {line.map(({ word, reading }) => (
                <span key={word.thai} className="relative inline-flex flex-col items-center">
                  <span className="text-2xl font-semibold leading-relaxed sm:text-3xl">
                    <ThaiGlyphs glyphs={reading.glyphs} />
                    <span className="sr-only">
                      <span lang="th">{word.thai}</span>
                      {reading.readable ? `, ${word.rom}, ${word.en}` : ', not readable yet'}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'text-[11px] leading-tight text-muted-foreground transition-opacity motion-reduce:transition-none',
                      reading.readable ? 'opacity-100' : 'opacity-0',
                    )}
                  >
                    {word.en}
                  </span>
                </span>
              ))}
            </p>
          ))}
        </div>
        {done && (
          <div role="status" className="mt-5 rounded-2xl border border-success/30 bg-success/10 p-4">
            <p className="flex items-center gap-2 font-bold">
              <PartyPopper className="h-5 w-5 text-success" />
              Postcard read!
            </p>
            <p className="mt-1 text-sm">{POSTCARD.translation}</p>
            <div className="mt-3">
              <ListenButton text={message} name="the postcard" label="Listen to the postcard" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
