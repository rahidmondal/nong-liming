import { Page, PageHeader } from '@/components/Page';
import { useState } from 'react';
import { AddFromDictionaryDialog } from './AddFromDictionaryDialog';
import type { DictionaryEntryData } from './dictionaryData';
import { DictionaryEntry } from './DictionaryEntry';
import { DictionarySearch } from './DictionarySearch';
import { useDictionary } from './useDictionary';

export function DictionaryPage() {
  const { query, setQuery, results } = useDictionary();
  const [selectedEntry, setSelectedEntry] = useState<DictionaryEntryData | null>(null);

  return (
    <Page>
      <PageHeader back="/me" title="Dictionary" description="Look up a word and add it to a deck." />

      <DictionarySearch query={query} setQuery={setQuery} />

      <main className="flex flex-col gap-3">
        {results.length > 0 ? (
          results.map(entry => (
            <DictionaryEntry
              key={entry.id}
              entry={entry}
              onAdd={e => {
                setSelectedEntry(e);
              }}
            />
          ))
        ) : (
          <p className="text-center py-12 text-muted-foreground">No words found for “{query}”</p>
        )}
      </main>

      <AddFromDictionaryDialog
        open={selectedEntry !== null}
        entry={selectedEntry}
        onClose={() => {
          setSelectedEntry(null);
        }}
        onAdded={() => {
          setSelectedEntry(null);
        }}
      />
    </Page>
  );
}
