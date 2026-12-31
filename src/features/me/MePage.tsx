import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, Settings } from 'lucide-react';
import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { ThaiFlameIcon, ThaiManuscriptIcon, ThaiScriptIcon } from '@/components/ThaiIcons';
import { Page, PageHeader } from '@/components/Page';
import { iconButton, tile, tileLink } from '@/lib/ui';
import { db } from '@/lib/db';
import { getLearnerName } from '@/lib/onboarding';
import { getStudyStreak } from '@/lib/study-streak';
import { buildCoursePlan } from '@/features/guidedStudy/coursePlan';
import { dayStatus } from '@/features/guidedStudy/courseProgress';
import { completedDays } from '@/features/journey/journeyLogic';
import { JOURNEY_ID } from '@/features/journey/journeyTypes';
import { NongLiMing } from '@/features/journey/NongLiMing';
import { tripSummary } from '@/features/liming/tripSummary';
import { useLocalDateKey } from '@/hooks/useLocalDateKey';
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
  const today = useLocalDateKey();
  const data = useLiveQuery(async () => {
    try {
      const [items, progress, stats, streak, journey] = await Promise.all([
        db.itemMemory.toArray(),
        db.missionProgress.toArray(),
        db.userStats.get(1),
        getStudyStreak(),
        db.journey.get(JOURNEY_ID),
      ]);
      return { items, progress, duration: stats?.courseDuration ?? 45, streak, journey, error: false };
    } catch {
      return {
        items: [],
        progress: [],
        duration: 45 as const,
        streak: { current: 0, longest: 0, today: false },
        journey: undefined,
        error: true,
      };
    }
  });
  const days = buildCoursePlan(data?.duration ?? 45);
  const completed = days.filter(day => dayStatus(day, data?.progress ?? []) === 'done');
  const summary = summarizeItems(data?.items ?? [], new Date());
  const trip = tripSummary(data?.journey, completedDays(data?.progress ?? []), today);

  return (
    <Page>
      <PageHeader
        title={name || 'Me'}
        description="Your progress, all in one place."
        actions={
          <Link to="/settings" className={iconButton} aria-label="Settings" title="Settings">
            <Settings className="h-5 w-5" />
          </Link>
        }
      />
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
          <section aria-label="Study streak" className={`${tile} p-5`}>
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

        {data && !data.error && (
          <section aria-label="Your trip" className={`${tile} p-5 flex items-center gap-4`}>
            <NongLiMing outfit="guide" className="h-14 w-14 shrink-0" />
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold">Your trip</h2>
              {trip.started ? (
                <dl className="mt-2 grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">City</dt>
                    <dd className="font-bold">{trip.city}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Baht</dt>
                    <dd className="font-bold">{trip.baht}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Different jobs done</dt>
                    <dd className="font-bold">{trip.jobsDone}</dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-muted-foreground mt-1">
                  Travel across Thailand to meet Nong LiMing in Pattaya.
                </p>
              )}
              <Link to="/journey" className="inline-block text-sm font-semibold text-primary mt-3">
                {trip.started ? 'Continue your journey →' : 'Start your journey →'}
              </Link>
            </div>
          </section>
        )}

        <section aria-label="Look up and settings" className="space-y-3">
          <h2 className="text-xl font-bold">Look up and settings</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {LOOK_UP.map(({ id, to, title, detail, Icon }) => (
              <Link
                key={id}
                id={id}
                to={to}
                className={`flex items-center gap-3 p-4 ${tileLink}`}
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
          <div className={`${tile} overflow-x-auto`}>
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
    </Page>
  );
}
