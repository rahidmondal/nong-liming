import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, Settings } from 'lucide-react';
import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { ThaiFlameIcon, ThaiManuscriptIcon, ThaiScriptIcon } from '@/components/ThaiIcons';
import { db } from '@/lib/db';
import { getLearnerName } from '@/lib/onboarding';
import { getStudyStreak } from '@/lib/study-streak';
import { buildCoursePlan } from '@/features/guidedStudy/coursePlan';
import { dayStatus } from '@/features/guidedStudy/courseProgress';
import { summarizeItems } from '@/features/guidedStudy/itemMemory';
import type { ItemKind } from '@/features/guidedStudy/missionTypes';
import { FlashcardStats } from '@/features/stats/FlashcardStats';
import { PracticeOverview } from '@/features/stats/PracticeOverview';
import { PhanKhru } from '@/features/waikru/PhanKhru';

const ITEM_ROWS: { kind: ItemKind; label: string }[] = [
  { kind: 'consonant', label: 'Consonants' },
  { kind: 'vowel', label: 'Vowels' },
  { kind: 'tone', label: 'Tone marks' },
  { kind: 'digit', label: 'Thai digits' },
  { kind: 'sign', label: 'Other signs' },
  { kind: 'phrase', label: 'Phrases' },
  { kind: 'rule', label: 'Rules' },
];

const LOOK_UP: {
  id: string;
  to: string;
  title: string;
  detail: string;
  Icon: ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'nav-reference',
    to: '/reference',
    title: 'Reference',
    detail: 'All consonants, vowels, numbers and tones',
    Icon: ThaiScriptIcon,
  },
  {
    id: 'nav-dictionary',
    to: '/dictionary',
    title: 'Dictionary',
    detail: 'Look up a word and add it to a deck',
    Icon: ThaiManuscriptIcon,
  },
  { id: 'settings-link', to: '/settings', title: 'Settings', detail: 'Pace, audio, theme and backups', Icon: Settings },
];

export function MePage() {
  const name = getLearnerName();
  const data = useLiveQuery(async () => {
    try {
      const [items, progress, stats, streak] = await Promise.all([
        db.itemMemory.toArray(),
        db.missionProgress.toArray(),
        db.userStats.get(1),
        getStudyStreak(),
      ]);
      return { items, progress, duration: stats?.courseDuration ?? 45, streak, error: false };
    } catch {
      return {
        items: [],
        progress: [],
        duration: 45 as const,
        streak: { current: 0, longest: 0, today: false },
        error: true,
      };
    }
  });
  const days = buildCoursePlan(data?.duration ?? 45);
  const completed = days.filter(day => dayStatus(day, data?.progress ?? []) === 'done');
  const summary = summarizeItems(data?.items ?? [], new Date());

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pb-10">
      <header className="py-6">
        <h1 className="text-3xl font-bold tracking-tight">{name || 'Me'}</h1>
        <p className="text-muted-foreground mt-1">Your progress, all in one place.</p>
      </header>
      <main className="space-y-8">
        {data?.error && (
          <p role="alert" className="rounded-2xl border border-destructive/30 p-4 text-sm text-destructive">
            Your progress could not be loaded. Reload the page to try again.
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <section aria-label="Course" className="rounded-2xl bg-primary/10 border border-primary/20 p-5">
            <h2 className="text-sm font-semibold">Course</h2>
            <p className="text-3xl font-bold text-primary mt-2">
              {completed.length}
              <span className="text-base text-muted-foreground"> / {days.length} days</span>
            </p>
            <Link to="/course" className="inline-block text-sm font-semibold text-primary mt-3">
              Open your course →
            </Link>
          </section>
          <section aria-label="Study streak" className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <ThaiFlameIcon className="w-4 h-4 text-primary" />
              Streak
            </h2>
            <p className="text-3xl font-bold mt-2">
              {data?.streak.current ?? 0}
              <span className="text-base text-muted-foreground">{data?.streak.current === 1 ? ' day' : ' days'}</span>
            </p>
            <p className="text-xs text-muted-foreground mt-3">
              Best {data?.streak.longest ?? 0}. Any lesson, review or practice counts.
            </p>
          </section>
        </div>

        <section aria-label="Look up and settings" className="space-y-3">
          <h2 className="text-xl font-bold">Look up and settings</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {LOOK_UP.map(({ id, to, title, detail, Icon }) => (
              <Link
                key={id}
                id={id}
                to={to}
                className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary transition-colors"
              >
                <Icon className="w-7 h-7 text-primary shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-sm">{title}</span>
                  <span className="block text-xs text-muted-foreground mt-0.5">{detail}</span>
                </span>
                <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 sm:hidden" />
              </Link>
            ))}
          </div>
        </section>
        <section aria-label="What you know" className="space-y-3">
          <div>
            <h2 className="text-xl font-bold">What you know</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Known means you remembered it a week after learning it. Due items are waiting in Review.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  <th scope="col" className="text-left font-medium p-3">
                    From the course
                  </th>
                  <th scope="col" className="text-right font-medium p-3">
                    Known
                  </th>
                  <th scope="col" className="text-right font-medium p-3">
                    Learning
                  </th>
                  <th scope="col" className="text-right font-medium p-3">
                    Due
                  </th>
                </tr>
              </thead>
              <tbody>
                {ITEM_ROWS.map(row => {
                  const counts = summary[row.kind];
                  return (
                    <tr key={row.kind} className="border-b border-border last:border-0">
                      <th scope="row" className="text-left font-medium p-3">
                        {row.label}
                        <span className="block text-xs font-normal text-muted-foreground">
                          {counts.introduced} of {counts.total} met
                        </span>
                      </th>
                      <td className="text-right p-3 font-semibold">{counts.known}</td>
                      <td className="text-right p-3">{counts.learning}</td>
                      <td className="text-right p-3">{counts.due}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <PracticeOverview />
        <PhanKhru />
        <FlashcardStats />
      </main>
    </div>
  );
}
