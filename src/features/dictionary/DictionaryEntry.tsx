import { Plus } from 'lucide-react';
import { buttonSoft, tile } from '@/lib/ui';
import { ToneDiagram } from '../reference/components/ToneDiagram';
import type { DictionaryEntryData } from './dictionaryData';

export const TONE_NAMES = ['mid', 'low', 'falling', 'high', 'rising'];

export function ToneBadge({ tone }: { tone: number }) {
  const toneName = TONE_NAMES[tone] ?? 'mid';
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      <span className="inline-block w-7 h-3.5" aria-hidden="true">
        <ToneDiagram type={toneName} compact />
      </span>
      {toneName} tone
    </span>
  );
}

interface DictionaryEntryProps {
  entry: DictionaryEntryData;
  onAdd: (entry: DictionaryEntryData) => void;
}

export function DictionaryEntry({ entry, onAdd }: DictionaryEntryProps) {
  return (
    <div className={`${tile} p-4 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center`}>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h3 lang="th" className="text-xl font-bold font-sarabun text-foreground mr-1">
            {entry.word}
          </h3>
          <span className="text-sm text-muted-foreground">{entry.pronunciation}</span>
          <ToneBadge tone={entry.tone} />
        </div>
        <p className="text-base text-foreground font-medium mb-1">{entry.meaning}</p>
        {entry.example && <p className="text-sm text-muted-foreground">e.g. {entry.example}</p>}
      </div>
      <button
        type="button"
        onClick={() => {
          onAdd(entry);
        }}
        className={`${buttonSoft} shrink-0 w-full sm:w-auto`}
      >
        <Plus className="w-4 h-4" />
        Add to deck
      </button>
    </div>
  );
}
