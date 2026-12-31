import type { ComponentType } from 'react';
import { Puzzle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThaiBellIcon, ThaiManuscriptIcon, ThaiPavilionIcon, ThaiScriptIcon } from '@/components/ThaiIcons';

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
        title: 'Tone Trainer',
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
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pb-10">
      <header className="py-6">
        <h1 className="text-3xl font-bold tracking-tight">Practise</h1>
        <p className="text-muted-foreground mt-1">Extra practice for what your lessons teach.</p>
      </header>
      <main className="space-y-8">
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
                  className="flex items-center gap-4 p-5 rounded-2xl border border-border bg-card hover:border-primary transition-colors"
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
    </div>
  );
}
