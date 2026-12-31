import { Fragment } from 'react';
import { cn } from '@/lib/utils';
import type { GlyphReading } from './thaiReading';

function words(glyphs: GlyphReading[]): GlyphReading[][] {
  const out: GlyphReading[][] = [[]];
  for (const glyph of glyphs) {
    if (glyph.text.trim() === '') out.push([]);
    else out[out.length - 1].push(glyph);
  }
  return out.filter(word => word.length > 0);
}

export function ThaiGlyphs({ glyphs, className }: { glyphs: GlyphReading[]; className?: string }) {
  return (
    <span lang="th" aria-hidden="true" className={className}>
      {words(glyphs).map((word, w) => (
        <Fragment key={w}>
          {w > 0 && ' '}
          <span className="inline-block whitespace-nowrap">
            {word.map((glyph, i) => (
              <span
                key={i}
                data-known={glyph.known}
                className={cn(
                  'inline-block transition-[opacity,filter] duration-700 motion-reduce:transition-none',
                  !glyph.known && 'opacity-30 blur-[0.08em]',
                )}
              >
                {glyph.text}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
