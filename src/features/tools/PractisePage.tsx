import type { ComponentType } from 'react';
import { ArrowRight, Puzzle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Page, PageHeader } from '@/components/Page';
import { tileLink } from '@/lib/ui';
import { ThaiBellIcon, ThaiManuscriptIcon, ThaiPavilionIcon, ThaiScriptIcon } from '@/components/ThaiIcons';
import { NongLiMing } from '@/features/journey/NongLiMing';
import { StreetIcon } from '@/features/street/StreetIcon';

interface Tool {
  id: string;
  to: string;
  title: string;
  detail: string;
  Icon: ComponentType<{ className?: string }>;
}

const GROUPS: { title: string; detail: string; tools: Tool[] }[] = [
  {
    title: 'Listen and speak',
    detail: 'Use your phrases out loud and tune your ear.',
    tools: [
      {
        id: 'nav-lessons',
        to: '/lessons',
        title: 'Conversations',
        detail: 'Choose your replies in short everyday dialogues.',
        Icon: ThaiPavilionIcon,
      },
      {
        id: 'nav-tone-trainer',
        to: '/tone-trainer',
        title: 'Tone trainer',
        detail: 'Hear a syllable and pick its tone.',
        Icon: ThaiBellIcon,
      },
    ],
  },
  {
    title: 'Read and write',
    detail: 'Put the letters from your lessons to work.',
    tools: [
      {
        id: 'nav-reading',
        to: '/reading',
        title: 'Reading',
        detail: 'Read a short story and tap words for help.',
        Icon: ThaiManuscriptIcon,
      },
      {
        id: 'nav-builder',
        to: '/builder',
        title: 'Word builder and writing pad',
        detail: 'Build syllables from letters, or write by hand.',
        Icon: ThaiScriptIcon,
      },
      {
        id: 'nav-sentence-practice',
        to: '/sentence-practice',
        title: 'Sentence practice',
        detail: 'Arrange words into your own sentences.',
        Icon: Puzzle,
      },
    ],
  },
];

export function PractisePage() {
  return (
    <Page>
      <PageHeader title="Practise" description="Extra practice for what your lessons teach." />
      <main className="space-y-8">
        <Link
          id="nav-journey"
          to="/journey"
          className="flex items-center gap-4 rounded-3xl bg-feature p-5 text-feature-foreground shadow-lg transition hover:brightness-105 sm:p-6"
        >
          <NongLiMing outfit="guide" className="h-14 w-14 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold tracking-wide text-feature-muted">NEW GAME</span>
            <span className="block text-xl font-bold">Journey to Pattaya</span>
            <span className="mt-1 block text-sm text-feature-muted">
              Land in Chiang Mai, do small jobs in Thai, earn baht and find your way to Nong LiMing.
            </span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0" />
        </Link>
        <Link
          id="nav-street"
          to="/street"
          className="flex items-center gap-4 rounded-3xl bg-feature p-5 text-feature-foreground shadow-lg transition hover:brightness-105 sm:p-6"
        >
          <StreetIcon className="h-14 w-14 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold tracking-wide text-feature-muted">NEW</span>
            <span className="block text-xl font-bold">Thai street</span>
            <span className="mt-1 block text-sm text-feature-muted">
              Every sign is real Thai. Read them as you learn the letters, and stamp the ones you can read.
            </span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0" />
        </Link>
        {GROUPS.map(group => (
          <section key={group.title} aria-label={group.title} className="space-y-3">
            <div>
              <h2 className="text-xl font-bold">{group.title}</h2>
              <p className="text-sm text-muted-foreground">{group.detail}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {group.tools.map(({ id, to, title, detail, Icon }) => (
                <Link
                  key={id}
                  id={id}
                  to={to}
                  className={`flex items-center gap-4 p-5 ${tileLink}`}
                >
                  <Icon className="w-9 h-9 text-primary shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-bold">{title}</span>
                    <span className="block text-xs text-muted-foreground mt-1">{detail}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>
    </Page>
  );
}
