import { SpeedPill } from '@/components/PlaybackSpeedSelector';
import { consonants } from '@/data/consonants';
import { numbers } from '@/data/numbers';
import { tones } from '@/data/tones';
import { vowels } from '@/data/vowels';
import { ConsonantChart } from '@/features/reference/components/ConsonantChart';
import { ThaiCard } from '@/features/reference/components/ThaiCard';
import { ToneDiagram } from '@/features/reference/components/ToneDiagram';
import { VowelChart } from '@/features/reference/components/VowelChart';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ThaiNumberIcon as Hash,
  ThaiManuscriptIcon as Languages,
  ThaiBellIcon as Music,
  ThaiScriptIcon as Type,
} from '@/components/ThaiIcons';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Page, PageHeader } from '@/components/Page';
import { callout, card, segmentedItem, segmentedList } from '@/lib/ui';

type Tab = 'consonants' | 'vowels' | 'numbers' | 'tones';

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'consonants', label: 'Consonants', icon: <Type className="w-4 h-4" /> },
  { key: 'vowels', label: 'Vowels', icon: <Languages className="w-4 h-4" /> },
  { key: 'numbers', label: 'Numbers', icon: <Hash className="w-4 h-4" /> },
  { key: 'tones', label: 'Tones', icon: <Music className="w-4 h-4" /> },
];

export function ReferencePage() {
  const [params] = useSearchParams();
  const [activeTab, setActiveTab] = useState<Tab>(
    () => TABS.find(tab => tab.key === params.get('tab'))?.key ?? 'consonants',
  );
  const userStats = useLiveQuery(() => db.userStats.get(1));

  const hindiNote = (
    <p className={`${callout} p-4 mb-6 text-sm leading-relaxed`}>
      The small letter in each card’s corner is the closest Hindi (Devanagari) sound, for learners who read Hindi. It is
      only approximate, so trust the audio first.
    </p>
  );

  return (
    <Page wide>
      <PageHeader
        back="/me"
        title="Reference"
        description="All consonants, vowels, numbers and tones."
        actions={
          userStats && (
            <SpeedPill
              currentSpeed={userStats.playbackSpeed}
              onSpeedChange={speed => void db.userStats.update(1, { playbackSpeed: speed })}
            />
          )
        }
      />

      <nav id="reference-tabs" aria-label="Thai reference sections" className={`${segmentedList} mb-6 overflow-x-auto`}>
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
        {activeTab === 'consonants' && (
          <>
            {hindiNote}
            <ConsonantChart consonants={consonants} />
          </>
        )}
        {activeTab === 'vowels' && (
          <>
            {hindiNote}
            <VowelChart vowels={vowels} />
          </>
        )}
        {activeTab === 'numbers' && (
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3 flex items-center gap-2">
              Thai numerals
              <span className="text-sm font-normal text-muted-foreground">({numbers.length})</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {numbers.map(n => (
                <ThaiCard
                  key={n.id}
                  thaiChar={n.thaiChar}
                  english={`${n.arabicEquivalent} — ${n.english}`}
                  romanization={n.pronunciation}
                  audioText={n.thaiName}
                />
              ))}
            </div>
          </section>
        )}
        {activeTab === 'tones' && (
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3 flex items-center gap-2">
              Tone marks
              <span className="text-sm font-normal text-muted-foreground">({tones.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tones.map(t => (
                <div key={t.id} className={`flex flex-col gap-3 p-5 ${card}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-4xl font-bold text-foreground">{t.thaiChar ? `ก${t.thaiChar}` : '—'}</span>
                    <span className="text-sm font-semibold text-primary text-right">{t.english}</span>
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">{t.thaiName}</p>
                  <p className="text-sm text-muted-foreground">{t.effect}</p>
                  <div className="mt-1 px-3 py-2 bg-muted/50 rounded-xl">
                    <p className="text-xs text-muted-foreground mb-1 font-semibold">Tone contour</p>
                    <ToneDiagram type={t.diagram} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </Page>
  );
}
