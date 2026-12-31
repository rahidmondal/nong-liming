import { Blocks, PenLine } from 'lucide-react';
import { lazy, useState } from 'react';
import { Page, PageHeader } from '@/components/Page';
import { PageBoundary } from '@/components/PageBoundary';
import { segmentedItem, segmentedList } from '@/lib/ui';
import { WordBuilder } from './word-builder/WordBuilder';
const WritingPad = lazy(() => import('./writing-pad/WritingPad').then(module => ({ default: module.WritingPad })));

type Tab = 'word-builder' | 'writing-pad';

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'word-builder', label: 'Word builder', icon: <Blocks className="w-4 h-4" /> },
  { key: 'writing-pad', label: 'Writing pad', icon: <PenLine className="w-4 h-4" /> },
];

export function BuilderPage() {
  const [activeTab, setActiveTab] = useState<Tab>('word-builder');

  return (
    <Page wide>
      <PageHeader
        back="/practice"
        title="Word builder and writing pad"
        description="Build syllables from letters, or write by hand."
      />

      <nav aria-label="Builder tools" className={`${segmentedList} mb-6 max-w-md`}>
        {TABS.map(tab => (
          <button
            key={tab.key}
            type="button"
            aria-pressed={activeTab === tab.key}
            onClick={() => {
              setActiveTab(tab.key);
            }}
            className={segmentedItem(activeTab === tab.key)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      <main>
        {activeTab === 'word-builder' && <WordBuilder />}
        {activeTab === 'writing-pad' && (
          <PageBoundary>
            <WritingPad />
          </PageBoundary>
        )}
      </main>
    </Page>
  );
}
