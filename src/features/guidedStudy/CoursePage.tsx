import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, Check, Play, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Page, PageHeader } from '@/components/Page';
import { db } from '@/lib/db';
import { LiMingNote } from '@/features/liming/LiMingNote';
import { milestoneLine } from '@/features/liming/liMingLines';
import { COURSE_STAGES, buildCoursePlan, courseDayUrl, type CourseDayKind } from './coursePlan';
import { courseRows, dayStatus, lessonAction, nextDayOf } from './courseProgress';

const KIND_LABELS: Record<CourseDayKind, string> = {
  lesson: 'Lesson',
  review: 'Recap',
  checkpoint: 'Checkpoint',
};

export function CoursePage() {
  const progress = useLiveQuery(() => db.missionProgress.toArray(), [], []);
  const userStats = useLiveQuery(() => db.userStats.get(1));
  const days = buildCoursePlan(userStats?.courseDuration ?? 45);
  const duration = days.length;
  const completed = days.filter(day => dayStatus(day, progress) === 'done');
  const next = nextDayOf(days, progress);
  const latest = courseRows(progress)
    .filter(row => row.lastCompletedAt)
    .sort((a, b) => (b.lastCompletedAt ?? 0) - (a.lastCompletedAt ?? 0))
    .at(0);
  const latestAnswers = latest ? (latest.lastIndependent ?? latest.bestIndependent) : 0;

  return (
    <Page>
      <PageHeader
        title="Course"
        description={
          <>
            {duration} days: script, everyday Thai, and time to practise.{' '}
            <Link to="/settings" className="text-primary font-semibold">
              Change pace
            </Link>
          </>
        }
      />
      <main className="space-y-6">
        <section
          id="nav-course"
          aria-label="Your course"
          className="rounded-[2rem] bg-feature text-feature-foreground p-6 sm:p-8 shadow-xl"
        >
          <div className="flex justify-between text-xs text-feature-muted mb-2">
            <span>
              {completed.length} of {duration} days completed
            </span>
            <span>{Math.round((completed.length / duration) * 100)}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Course progress"
            aria-valuenow={completed.length}
            aria-valuemax={duration}
            aria-valuemin={0}
            className="h-2 bg-feature-foreground/10 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-feature-foreground/60 rounded-full transition-all"
              style={{ width: `${String((completed.length / duration) * 100)}%` }}
            />
          </div>
          {next ? (
            <>
              <p className="mt-6 text-sm text-feature-muted">Next</p>
              <h2 className="text-2xl font-bold leading-tight mt-1">{next.title}</h2>
              <Link
                id="nav-daily-session"
                to={courseDayUrl(next)}
                className="mt-5 inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-feature-action text-feature-action-foreground px-5 py-4 font-bold hover:brightness-105 transition"
              >
                {dayStatus(next, progress) === 'retry' ? (
                  <RotateCcw className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5" />
                )}
                <span className="truncate">{lessonAction(next, dayStatus(next, progress))}</span>
                <ArrowRight className="w-5 h-5 ml-auto shrink-0" />
              </Link>
            </>
          ) : (
            <>
              <h2 className="mt-6 text-2xl font-bold leading-tight">You finished the course.</h2>
              <p className="mt-2 text-feature-muted leading-relaxed">
                Keep it fresh: review what is due, then use your Thai in the practice tools. Any day below stays open to
                revisit.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Link
                  to="/review"
                  className="inline-flex items-center justify-center rounded-2xl bg-feature-action text-feature-action-foreground px-5 py-4 font-bold"
                >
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
        </section>

        {latest && (
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 flex gap-3">
            <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Your latest step forward</p>
              <p className="text-sm text-muted-foreground mt-1">
                {latestAnswers} {latestAnswers === 1 ? 'answer' : 'answers'} on the first try without hints in your
                latest completed lesson.
              </p>
            </div>
          </div>
        )}

        {COURSE_STAGES.filter(stage => stage.firstDay <= duration).map(stage => (
          <section key={stage.id} className="rounded-3xl border border-border bg-card p-5" aria-label={stage.name}>
            <h2 className="text-sm font-bold text-muted-foreground">
              Days {stage.firstDay}–{stage.lastDay} · {stage.name}
            </h2>
            <ol className="mt-2 space-y-2">
              {days.slice(stage.firstDay - 1, stage.lastDay).map(day => {
                const status = dayStatus(day, progress);
                const active = day.id === next?.id;
                const note = status === 'done' ? milestoneLine(day.day) : null;
                return (
                  <li key={day.id}>
                    <Link
                      to={courseDayUrl(day)}
                      className={`flex items-center gap-3 p-3 rounded-2xl transition-colors ${active ? 'bg-primary/10 ring-1 ring-primary/30' : 'hover:bg-muted/50'}`}
                      aria-current={active ? 'step' : undefined}
                    >
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-bold text-sm ${status === 'done' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}
                      >
                        {status === 'done' ? <Check className="w-4 h-4" aria-label="Completed" /> : day.day}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-sm">{day.title}</span>
                        <span className="block text-xs text-muted-foreground mt-0.5">
                          {status === 'retry'
                            ? `Not passed yet · Retry Day ${String(day.day)}`
                            : `${KIND_LABELS[day.kind]} · ${String(day.minutes)} min`}
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
                    </Link>
                    {note && (
                      <LiMingNote size="h-10 w-10" className="px-2.5 pb-1 text-muted-foreground">
                        {note}
                      </LiMingNote>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </main>
    </Page>
  );
}
