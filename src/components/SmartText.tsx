import { X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DICTIONARY_DATA, type DictionaryEntryData } from '@/features/dictionary/dictionaryData';
import { AddFromDictionaryDialog } from '@/features/dictionary/AddFromDictionaryDialog';
import { ToneBadge } from '@/features/dictionary/DictionaryEntry';
import { buttonSecondary, iconButton } from '@/lib/ui';

interface SegmentData {
  segment: string;
  index: number;
  input: string;
  isWordLike?: boolean;
}

interface Segments {
  containing(codeUnitIndex?: number): SegmentData;
  [Symbol.iterator](): IterableIterator<SegmentData>;
}

interface Segmenter {
  segment(input: string): Segments;
}

type SegmenterConstructor = new (
  locales?: string | string[],
  options?: { granularity?: 'grapheme' | 'word' | 'sentence' },
) => Segmenter;

interface SmartTextProps {
  text: string;
  className?: string;
}

interface ActiveWord {
  entry: DictionaryEntryData;
  top: number;
  left: number;
}

const POPOVER_WIDTH = 288;

function findEntry(word: string): DictionaryEntryData | undefined {
  const clean = word.trim();
  return DICTIONARY_DATA.find(e => e.word === clean);
}

export function SmartText({ text, className = '' }: SmartTextProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [active, setActive] = useState<ActiveWord | null>(null);
  const [adding, setAdding] = useState<DictionaryEntryData | null>(null);

  const segments = useMemo(() => {
    try {
      const SegmenterCtor = (Intl as unknown as { Segmenter: SegmenterConstructor }).Segmenter;
      const segmenter = new SegmenterCtor('th-TH', { granularity: 'word' });
      return Array.from(segmenter.segment(text)).map(s => ({
        text: s.segment,
        entry: s.isWordLike ? findEntry(s.segment) : undefined,
      }));
    } catch {
      return [{ text, entry: undefined }];
    }
  }, [text]);

  const close = (returnFocus: boolean) => {
    setActive(null);
    if (returnFocus) trigger.current?.focus();
  };

  useEffect(() => {
    if (!active) return undefined;
    popover.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActive(null);
        trigger.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (popover.current?.contains(target) || trigger.current?.contains(target)) return;
      setActive(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [active]);

  const openWord = (entry: DictionaryEntryData, button: HTMLButtonElement) => {
    if (active?.entry === entry && trigger.current === button) {
      close(false);
      return;
    }
    const box = wrapper.current?.getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    const width = box?.width ?? POPOVER_WIDTH;
    const left = Math.max(0, Math.min(rect.left - (box?.left ?? 0), width - POPOVER_WIDTH));
    trigger.current = button;
    setActive({ entry, top: rect.bottom - (box?.top ?? 0) + 8, left });
  };

  return (
    <div ref={wrapper} className="relative">
      <div className={`leading-relaxed ${className}`}>
        {segments.map((segment, idx) => {
          const { entry } = segment;
          if (!entry)
            return (
              <span key={idx} className="text-foreground">
                {segment.text}
              </span>
            );
          return (
            <button
              key={idx}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={active?.entry === entry}
              onClick={e => {
                openWord(entry, e.currentTarget);
              }}
              className="inline rounded-md text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary transition-colors"
            >
              {segment.text}
            </button>
          );
        })}
      </div>

      {active && (
        <div
          ref={popover}
          role="dialog"
          aria-label={`${active.entry.word}: ${active.entry.meaning}`}
          tabIndex={-1}
          style={{ top: active.top, left: active.left, width: POPOVER_WIDTH }}
          className="absolute z-20 max-w-full rounded-2xl border border-border bg-popover p-4 text-base text-popover-foreground shadow-xl outline-none whitespace-normal"
        >
          <div className="flex items-start justify-between gap-2">
            <p lang="th" className="font-sarabun text-2xl font-bold leading-tight">
              {active.entry.word}
            </p>
            <button
              type="button"
              aria-label="Close"
              onClick={() => {
                close(true);
              }}
              className={`${iconButton} -mr-2 -mt-2`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">{active.entry.pronunciation}</span>
            <ToneBadge tone={active.entry.tone} />
          </div>
          <p className="mt-2 font-semibold">{active.entry.meaning}</p>
          {active.entry.example && <p className="mt-1 text-sm text-muted-foreground">e.g. {active.entry.example}</p>}
          <button
            type="button"
            onClick={() => {
              setAdding(active.entry);
              setActive(null);
            }}
            className={`${buttonSecondary} mt-3 w-full`}
          >
            Add to deck
          </button>
        </div>
      )}

      <AddFromDictionaryDialog
        open={adding !== null}
        entry={adding}
        returnFocusRef={trigger}
        onClose={() => {
          setAdding(null);
        }}
        onAdded={() => {
          setAdding(null);
        }}
      />
    </div>
  );
}
