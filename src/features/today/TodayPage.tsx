import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, Check, Play, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThaiFlameIcon } from '@/components/ThaiIcons';
import { db } from '@/lib/db';
import { callout } from '@/lib/ui';
import { getLearnerName } from '@/lib/onboarding';
import { getStudyStreak } from '@/lib/study-streak';
import { useLocalDateKey } from '@/hooks/useLocalDateKey';
import { buildCoursePlan, courseDayUrl } from '@/features/guidedStudy/coursePlan';
import { dayStatus, lessonAction } from '@/features/guidedStudy/courseProgress';
import { dueItemsFrom, summarizeItems } from '@/features/guidedStudy/itemMemory';
import { reviewLabel } from '@/features/guidedStudy/reviewMission';
import { TempleArtifact } from '@/features/guidedStudy/TempleArtifact';
import { completedDays } from '@/features/journey/journeyLogic';
import { JOURNEY_ID } from '@/features/journey/journeyTypes';
import { NongLiMing } from '@/features/journey/NongLiMing';
import { LiMingNote } from '@/features/liming/LiMingNote';
import { tripSummary } from '@/features/liming/tripSummary';
import { StreetIcon } from '@/features/street/StreetIcon';
import { milestoneToday, pickTodayMessage, planToday, type TodayStep } from './todayPlan';

const primaryButton =
  'mt-6 inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-feature-action text-feature-action-foreground px-5 py-4 font-bold hover:brightness-105 transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-feature-foreground';

function MoreDue({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <Link
      to="/review/today"
      className="mt-4 inline-flex items-center gap-2 text-sm text-feature-muted underline underline-offset-4"
    >
      {count} more due — review more
      <ArrowRight className="w-4 h-4" />
    </Link>
  );
}

function TodayCard({ step, duration }: { step: TodayStep; duration: number }) {
  if (step.kind === 'review')
    return (
      <>
        <span className="rounded-full bg-feature-foreground/10 px-3 py-1.5 text-xs font-semibold tracking-wide">
          FIRST, A QUICK REVIEW
        </span>
        <h2 className="mt-6 text-2xl sm:text-4xl font-bold leading-tight">
          {step.due} {step.due === 1 ? 'item is' : 'items are'} due
        </h2>
        <p className="mt-3 text-feature-muted leading-relaxed max-w-lg">
          Bring back what you learned before you add something new. It takes a few minutes.
        </p>
        <Link id="today-primary" to="/review/today" className={primaryButton}>
          <RotateCcw className="w-5 h-5" />
          {reviewLabel(step.due)}
          <ArrowRight className="w-5 h-5 ml-auto" />
        </Link>
      </>
    );
  if (step.kind === 'lesson')
    return (
      <>
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-feature-foreground/10 px-3 py-1.5 text-xs font-semibold tracking-wide">
            DAY {step.day.day} OF {duration}
          </span>
          <span className="text-sm text-feature-muted">{step.day.minutes} min</span>
        </div>
        <div className="mt-6 flex items-center gap-2 sm:gap-5">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-feature-muted mb-2">
              {step.status === 'retry'
                ? 'Give the checkpoint another go.'
                : step.status === 'continue'
                  ? 'Pick up where you left off.'
                  : 'Your next lesson'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold leading-tight">{step.day.title}</h2>
          </div>
          <TempleArtifact />
        </div>
        <p className="mt-3 text-feature-muted leading-relaxed max-w-lg">{step.day.goal}</p>
        <Link id="today-primary" to={courseDayUrl(step.day)} className={primaryButton}>
          {step.status === 'retry' ? <RotateCcw className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          <span className="truncate">{lessonAction(step.day, step.status)}</span>
          <ArrowRight className="w-5 h-5 ml-auto shrink-0" />
        </Link>
        <MoreDue count={step.moreDue} />
      </>
    );
  return (
    <>
      <span className="rounded-full bg-feature-foreground/10 px-3 py-1.5 text-xs font-semibold tracking-wide">
        {step.tomorrow ? 'DONE FOR TODAY' : 'COURSE COMPLETE'}
      </span>
      <h2 className="mt-6 text-2xl sm:text-4xl font-bold leading-tight">
        {step.tomorrow ? 'That’s today done.' : 'You finished the course.'}
      </h2>
      {(step.lessons.length > 0 || step.reviewed) && (
        <ul className="mt-4 space-y-2 text-feature-muted" aria-label="Done today">
          {step.lessons.map(day => (
            <li key={day.id} className="flex gap-2 items-start">
              <Check className="w-5 h-5 shrink-0" />
              Finished Day {day.day}: {day.title}
            </li>
          ))}
          {step.reviewed && (
            <li className="flex gap-2 items-start">
              <Check className="w-5 h-5 shrink-0" />
              {step.moreDue > 0 ? 'Finished today’s review' : 'Reviewed everything that was due'}
            </li>
          )}
        </ul>
      )}
      <MoreDue count={step.moreDue} />
      <Link
        to="/journey"
        className="mt-5 flex items-center gap-3 rounded-2xl bg-feature-foreground/10 p-3 hover:bg-feature-foreground/15"
      >
        <NongLiMing outfit="guide" className="h-8 w-8 shrink-0" />
        <span className="min-w-0 flex-1 text-sm">
          <span className="block font-semibold">Continue your journey</span>
          <span className="block text-feature-muted">Earn baht on your trip with today’s Thai.</span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0" />
      </Link>
      <Link
        to="/street"
        className="mt-3 flex items-center gap-3 rounded-2xl bg-feature-foreground/10 p-3 hover:bg-feature-foreground/15"
      >
        <StreetIcon className="h-8 w-8 shrink-0" />
        <span className="min-w-0 flex-1 text-sm">
          <span className="block font-semibold">Explore the street</span>
          <span className="block text-feature-muted">See which Thai signs you can read now.</span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0" />
      </Link>
      {step.tomorrow ? (
        <>
          <p className="mt-5 text-sm text-feature-muted">Tomorrow</p>
          <p className="text-lg font-semibold">
            Day {step.tomorrow.day}: {step.tomorrow.title}
          </p>
          <p className="mt-3 text-sm text-feature-muted">Your reviews will be waiting here too.</p>
          <Link
            id="today-primary"
            to={courseDayUrl(step.tomorrow)}
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4"
          >
            Can’t wait? Start Day {step.tomorrow.day} now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </>
      ) : (
        <>
          <p className="mt-3 text-feature-muted leading-relaxed max-w-lg">
            Keep what you learned fresh with reviews, and use it in the practice tools.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link id="today-primary" to="/review" className={`${primaryButton} mt-0`}>
              Review
            </Link>
            <Link
              to="/practice"
              className="inline-flex items-center justify-center rounded-2xl border border-feature-foreground/30 px-5 py-4 font-bold"
            >
              Practise
            </Link>
          </div>
        </>
      )}
    </>
  );
}

export function TodayPage() {
  const name = getLearnerName();
  const dateKey = useLocalDateKey();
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
      return { items: [], progress: [], duration: 45 as const, streak: null, journey: undefined, error: true };
    }
  }, [dateKey]);

  const now = new Date();
  const days = buildCoursePlan(data?.duration ?? 45);
  const progress = data?.progress ?? [];
  const step = planToday({ days, progress, dueCount: dueItemsFrom(data?.items ?? [], now).length, now });
  const summary = summarizeItems(data?.items ?? [], now);
  const completed = days.filter(day => dayStatus(day, progress) === 'done').length;
  const trip = tripSummary(data?.journey, completedDays(progress), dateKey);
  const message = pickTodayMessage({
    step,
    streak: data?.streak ?? null,
    milestone: milestoneToday(days, progress, now),
    tripStarted: trip.started,
    jobs: trip.jobsReady,
    baht: trip.baht,
  });

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pb-10">
      <header className="flex justify-between items-center py-6">
        <Link
          to="/"
          aria-label="น้องลีมิง — Nong LiMing home"
          className="flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-4"
        >
          <img src={`${import.meta.env.BASE_URL}logo-purple.svg`} alt="" className="h-12 w-12 shrink-0 rounded-[23%] dark:ring-1 dark:ring-primary/50" />
          <span className="flex flex-col gap-0.5">
            <span className="font-bold text-xl leading-tight">น้องลีมิง</span>
            <span className="text-[10px] font-semibold tracking-wide text-muted-foreground">Nong LiMing</span>
          </span>
        </Link>
        {data?.streak && data.streak.current > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-card border border-border px-3 py-1.5 text-sm font-semibold">
            <ThaiFlameIcon className="w-4 h-4 text-primary" />
            {data.streak.current}-day streak
          </span>
        )}
      </header>
      <main className="space-y-6">
        <div>
          <p className="text-sm text-muted-foreground">{name ? `Sà-wàt-dii, ${name}!` : 'Sà-wàt-dii!'}</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">Today</h1>
        </div>
        {data?.error && (
          <p role="alert" className="rounded-2xl border border-destructive/30 p-4 text-sm text-destructive">
            Your progress could not be loaded. Reload the page to try again.
          </p>
        )}
        {data && !data.error && (
          <section className={`${callout} p-3`}>
            <LiMingNote>{message.text}</LiMingNote>
          </section>
        )}
        {data ? (
          <section
            aria-label="Today’s step"
            className="relative overflow-hidden rounded-[2rem] bg-feature text-feature-foreground p-6 sm:p-8 shadow-xl"
          >
            <TodayCard step={step} duration={days.length} />
          </section>
        ) : (
          <p role="status" className="text-sm text-muted-foreground">
            Getting today ready…
          </p>
        )}
        <section aria-label="Your progress" className="rounded-3xl border border-border bg-card p-5 space-y-4">
          <div className="flex justify-between text-sm">
            <span className="font-semibold">Course</span>
            <span className="text-muted-foreground">
              {completed} of {days.length} days
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Course progress"
            aria-valuenow={completed}
            aria-valuemin={0}
            aria-valuemax={days.length}
            className="h-2 bg-muted rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${String((completed / days.length) * 100)}%` }}
            />
          </div>
          <dl className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-muted/50 p-3">
              <dt className="text-xs text-muted-foreground">Consonants</dt>
              <dd className="text-lg font-bold mt-1">
                {summary.consonant.introduced}/{summary.consonant.total}
              </dd>
            </div>
            <div className="rounded-2xl bg-muted/50 p-3">
              <dt className="text-xs text-muted-foreground">Vowels</dt>
              <dd className="text-lg font-bold mt-1">
                {summary.vowel.introduced}/{summary.vowel.total}
              </dd>
            </div>
            <div className="rounded-2xl bg-muted/50 p-3">
              <dt className="text-xs text-muted-foreground">Phrases known</dt>
              <dd className="text-lg font-bold mt-1">{summary.phrase.known}</dd>
            </div>
          </dl>
          <p className="text-xs text-muted-foreground">
            Letters count once a lesson has introduced them. A phrase is known once you’ve remembered it for a week.
          </p>
        </section>
      </main>
    </div>
  );
}
