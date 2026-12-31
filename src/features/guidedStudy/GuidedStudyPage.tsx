import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ThaiManuscriptIcon as BookOpen } from '@/components/ThaiIcons';
import { ArrowRight, Check, Lightbulb, RotateCcw, X } from 'lucide-react';
import { BackButton } from '@/components/BackButton';
import { callout, feedbackRight, feedbackWrong } from '@/lib/ui';
import { LiMingNote } from '@/features/liming/LiMingNote';
import { lessonCheer } from '@/features/liming/liMingLines';
import { COURSE_DAYS, courseDayUrl, type CourseDay } from './coursePlan';
import { PracticeLinks } from './PracticeLinks';
import { getDayMission } from './courseMissions';
import { CourseNotes, RevealCard } from './CourseNotes';
import { ListenButton, ListeningCue } from './ListenButton';
import { missedDays, passResults, summarizeRun } from './missionEngine';
import { saveMissionAction, type MissionAction } from './missionRepository';
import type { Mission, MissionProgress } from './missionTypes';
import { LessonArtwork } from './LessonArtwork';

function focusOnReveal(card: HTMLDivElement | null) {
  card?.focus();
}

function LessonNotes({ mission }: { mission: Mission }) {
  if (mission.course) return <CourseNotes course={mission.course} />;
  return (
    <div className="space-y-4">
      <p className="text-muted-foreground leading-relaxed">{mission.introduction}</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {mission.notes.map((note, i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-5">
            <p lang="th" className="text-3xl font-sarabun leading-relaxed mb-2">
              {note.thai}
            </p>
            <p className="font-semibold">{note.meaning}</p>
            {note.detail && <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{note.detail}</p>}
            <div className="mt-3">
              <ListenButton text={note.thai} />
            </div>
          </div>
        ))}
      </div>
      {mission.referencePath && (
        <Link className="inline-flex items-center gap-2 text-sm text-primary font-semibold" to={mission.referencePath}>
          <BookOpen className="w-4 h-4" />
          Explore the full reference
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}

export function GuidedLesson({
  mission,
  progressId,
  dayLabel,
  nextDay,
  isReview = false,
  mode = 'course',
}: {
  mission: Mission;
  progressId: string;
  dayLabel?: string;
  nextDay?: CourseDay;
  isReview?: boolean;
  mode?: 'course' | 'review';
}) {
  const [progress, setProgress] = useState<MissionProgress | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const saving = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef<number | undefined>(undefined);
  const feedbackPanel = useRef<HTMLDivElement>(null);
  const focusTarget = useRef<'heading' | 'feedback' | null>(null);

  useEffect(() => {
    let active = true;
    void saveMissionAction(progressId, mission, { type: 'open' })
      .then(value =>
        mode === 'review' && value.progress.run.completed
          ? saveMissionAction(progressId, mission, { type: 'restart' }, value.progress.updatedAt)
          : value,
      )
      .then(value => {
        if (!active) return;
        shownAt.current = value.progress.updatedAt;
        setProgress(value.progress);
      })
      .catch(() => {
        if (active) setError('Your lesson could not be loaded. Please try again.');
      });
    return () => {
      active = false;
    };
  }, [progressId, mission, mode]);

  useEffect(() => {
    const target = focusTarget.current;
    focusTarget.current = null;
    if (target === 'heading') heading.current?.focus();
    if (target === 'feedback') feedbackPanel.current?.focus();
  }, [progress]);

  const act = async (action: MissionAction) => {
    if (saving.current) return false;
    saving.current = true;
    setBusy(true);
    setError('');
    try {
      const { progress: latest, stale } = await saveMissionAction(progressId, mission, action, shownAt.current);
      const moved = stale || action.type === 'continue' || action.type === 'restart';
      shownAt.current = latest.updatedAt;
      if (moved || action.type === 'start') focusTarget.current = 'heading';
      else if (action.type === 'answer') focusTarget.current = 'feedback';
      setProgress(latest);
      if (moved) {
        setSelected([]);
        setShowNotes(false);
        setRevealed(false);
      }
      if (stale) setError('This lesson changed in another tab. Here is your latest place.');
      return !stale;
    } catch {
      setError('Your progress could not be saved. Please try the action again.');
      return false;
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };

  const rateRecall = async (answer: 'yes' | 'no') => {
    const saved = await act({ type: 'answer', selected: [answer] });
    if (saved && answer === 'yes') await act({ type: 'continue' });
  };

  const exitTo = mode === 'review' ? '/review' : '/course';

  if (!progress)
    return (
      <div className="max-w-xl mx-auto p-6">
        <BackButton fallback={exitTo} />
        <p role={error ? 'alert' : 'status'} className="mt-6">
          {error || 'Getting your lesson ready…'}
        </p>
        {error && (
          <button
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-xl"
            onClick={() => void act({ type: 'open' })}
            disabled={busy}
          >
            Try again
          </button>
        )}
      </div>
    );

  const run = progress.run;
  const exercise = mission.exercises[run.index];
  const summary = summarizeRun(run);
  const results = passResults(mission, run);
  const passed = results.every(result => result.passed);
  const repeatDays = missedDays(mission, run);
  const answerLabels = exercise.answer
    .map(id => exercise.options.find(option => option.id === id)?.label ?? '')
    .join(exercise.kind === 'order' ? ' ' : ', ');
  const count = mission.exercises.length;
  const completedCount = run.completed ? count : run.index;
  const visibleSelection = run.feedback?.selected ?? selected;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pb-8">
      <header className="flex items-center justify-between gap-4 py-5">
        <BackButton fallback={exitTo} />
        <span className="text-xs text-muted-foreground">
          {mode === 'review' ? 'Review' : dayLabel} · {mission.minutes} min
        </span>
      </header>
      <div className="flex items-center justify-between mb-2 text-xs text-muted-foreground">
        <span>
          {!run.started
            ? 'Learn → Try → Reflect'
            : run.completed
              ? mode === 'review'
                ? 'Review complete'
                : 'Practice complete'
              : `Exercise ${String(run.index + 1)} of ${String(count)}`}
        </span>
        <span>
          {completedCount}/{count}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Lesson progress"
        aria-valuemin={0}
        aria-valuemax={count}
        aria-valuenow={completedCount}
        className="h-2 rounded-full bg-muted mb-7 overflow-hidden"
      >
        <div
          className="bg-primary h-full rounded-full transition-all duration-300"
          style={{ width: `${String((completedCount / count) * 100)}%` }}
        />
      </div>
      {error && (
        <p role="alert" className="p-3 rounded-xl border border-destructive/30 text-destructive mb-4">
          {error}
        </p>
      )}

      {run.completed ? (
        <section className="space-y-6">
          <div className="text-center rounded-[2rem] bg-feature text-feature-foreground p-8">
            <div className="w-16 h-16 rounded-full bg-feature-action text-feature-action-foreground mx-auto flex items-center justify-center mb-4">
              {passed ? <Check className="w-8 h-8" /> : <RotateCcw className="w-8 h-8" />}
            </div>
            <p className="text-feature-muted text-sm mb-2">
              {mode === 'review'
                ? 'Brought back and saved'
                : passed
                  ? 'One more step you can build on'
                  : 'Not passed yet'}
            </p>
            <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold outline-none">
              {mode === 'review'
                ? 'Review done'
                : passed
                  ? `Lesson complete: ${mission.title}`
                  : `Keep going: ${mission.title}`}
            </h1>
            <p className="text-feature-muted mt-3">
              {mode === 'review'
                ? 'Anything you missed comes back sooner. The rest waits until you are about to forget it.'
                : mission.outcome}
            </p>
          </div>
          {mode === 'course' && passed && mission.course && (
            <div className={`${callout} p-3`}>
              <LiMingNote>{lessonCheer(mission.course.day)}</LiMingNote>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-card border border-border rounded-2xl p-5">
              <p className="text-3xl font-bold text-primary">
                {summary.independent}
                <span className="text-base text-muted-foreground">/{count}</span>
              </p>
              <p className="text-sm mt-2">First try, without hints</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5">
              <p className="text-3xl font-bold">{summary.supported}</p>
              <p className="text-sm mt-2">Solved with support</p>
            </div>
          </div>
          {results.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <h2 className="font-bold">Your checkpoint</h2>
              <ul className="space-y-1 text-sm">
                {results.map(result => (
                  <li key={result.skill} className="capitalize">
                    {result.skill}: {result.score} of {result.total} · {result.needed} needed ·{' '}
                    {result.passed ? 'passed' : 'not yet'}
                  </li>
                ))}
              </ul>
              {repeatDays.length > 0 && (
                <>
                  <p className="text-sm text-muted-foreground">Practise the days you missed:</p>
                  <div className="flex flex-wrap gap-2">
                    {COURSE_DAYS.filter(day => repeatDays.includes(day.day)).map(day => (
                      <Link key={day.id} to={courseDayUrl(day)} className="rounded-xl bg-muted px-3 py-2 text-sm">
                        Day {day.day}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
          {mode === 'course' && (
            <div className="rounded-2xl bg-muted/50 p-5">
              <h2 className="font-bold">
                {summary.practiceSkills.length ? 'Your next practice focus' : 'Make it stick'}
              </h2>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                {summary.practiceSkills.length
                  ? `Give ${summary.practiceSkills.map(skill => skill.replaceAll('-', ' ')).join(', ')} another try next time. Corrections are part of learning.`
                  : 'What you learned today comes back in your reviews, so it sticks.'}
              </p>
            </div>
          )}
          {mode === 'course' && mission.course && passed && <PracticeLinks mission={mission} />}
          {mode === 'course' && !passed ? (
            <button
              className="w-full flex justify-center items-center gap-3 bg-primary text-primary-foreground rounded-2xl px-5 py-4 font-bold disabled:opacity-60"
              disabled={busy}
              onClick={() => void act({ type: 'restart' })}
            >
              <RotateCcw className="w-5 h-5" />
              {mission.course ? `Retry Day ${String(mission.course.day)}` : 'Try again'}
            </button>
          ) : (
            <Link
              to={mode === 'course' && nextDay ? courseDayUrl(nextDay) : '/'}
              replace={mode === 'course' && Boolean(nextDay)}
              className="flex justify-center items-center gap-3 bg-primary text-primary-foreground rounded-2xl px-5 py-4 font-bold"
            >
              {mode === 'course' && nextDay ? `Next: Day ${String(nextDay.day)}` : 'Back to Today'}
              <ArrowRight className="w-5 h-5" />
            </Link>
          )}
          {mode === 'course' && (!passed || Boolean(nextDay)) && (
            <Link
              to="/"
              className="flex justify-center items-center rounded-2xl border border-border bg-card px-5 py-3 font-bold"
            >
              Back to Today
            </Link>
          )}
          {mode === 'course' && passed && (
            <button
              className="w-full flex items-center justify-center gap-2 text-sm text-muted-foreground py-3"
              disabled={busy}
              onClick={() => void act({ type: 'restart' })}
            >
              <RotateCcw className="w-4 h-4" />
              Practise again
            </button>
          )}
        </section>
      ) : !run.started ? (
        <section className="space-y-6">
          <div>
            <LessonArtwork track={mission.track} missionId={mission.id} className="w-44 sm:w-52 mx-auto mb-3" />
            <p className="text-xs text-primary font-bold uppercase tracking-widest mt-5">{mission.subtitle}</p>
            <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold mt-2 outline-none">
              {mission.title}
            </h1>
            <p className="text-muted-foreground mt-3">{mission.outcome}</p>
          </div>
          {isReview && mission.course ? (
            <CourseNotes course={mission.course} brief />
          ) : isReview ? (
            <p className="text-muted-foreground leading-relaxed">
              See what you remember. Try the questions first, then open the lesson notes or a hint whenever you need
              help.
            </p>
          ) : (
            <LessonNotes mission={mission} />
          )}
          <button
            onClick={() => void act({ type: 'start' })}
            disabled={busy}
            className="w-full flex justify-center items-center gap-3 rounded-2xl bg-primary text-primary-foreground font-bold p-4 disabled:opacity-60"
          >
            Let’s try it
            <ArrowRight className="w-5 h-5" />
          </button>
          <p className="text-xs text-center text-muted-foreground">
            No timer. Hints whenever you need them. Your place is saved.
          </p>
        </section>
      ) : (
        <section className="space-y-5">
          <div className="flex justify-between items-center gap-3">
            <span className="text-xs uppercase tracking-widest font-bold text-primary">
              {exercise.kind === 'order'
                ? 'Build your reply'
                : exercise.kind === 'recall'
                  ? 'Say it aloud'
                  : 'Give it a try'}
            </span>
            {mode === 'course' && (
              <button
                disabled={busy}
                onClick={async () => {
                  if (showNotes) setShowNotes(false);
                  else if (await act({ type: 'hint' })) setShowNotes(true);
                }}
                className="text-xs text-muted-foreground underline underline-offset-4"
              >
                {showNotes ? 'Close notes' : 'Lesson notes'}
              </button>
            )}
          </div>
          {showNotes && (
            <div className="p-4 rounded-2xl bg-muted/40">
              <LessonNotes mission={mission} />
            </div>
          )}
          <h1 ref={heading} tabIndex={-1} className="text-2xl sm:text-3xl font-bold leading-snug outline-none">
            {exercise.prompt}
          </h1>
          {exercise.cue && (
            <div className="rounded-2xl bg-card border border-border p-6 text-center">
              <p lang="th" className="text-4xl font-sarabun leading-relaxed">
                {exercise.cue}
              </p>
              {exercise.audio && (
                <div className="mt-4">
                  <ListenButton text={exercise.audio} />
                </div>
              )}
            </div>
          )}
          {!exercise.cue && exercise.audio && <ListenButton text={exercise.audio} />}
          {exercise.listening && <ListeningCue key={exercise.id} {...exercise.listening} />}

          {exercise.kind === 'order' && (
            <div
              className="min-h-24 rounded-2xl border-2 border-dashed border-primary/30 p-4 flex flex-wrap gap-2 items-center"
              aria-label="Your sentence"
            >
              {visibleSelection.length === 0 ? (
                <p className="text-sm text-muted-foreground">Tap the words below in order.</p>
              ) : (
                visibleSelection.map((id, i) => {
                  const label = exercise.options.find(o => o.id === id)?.label ?? '';
                  const inPlace = label === exercise.options.find(o => o.id === exercise.answer[i])?.label;
                  return (
                    <button
                      key={id}
                      disabled={busy || Boolean(run.feedback)}
                      aria-label={`Remove ${label}`}
                      onClick={() => {
                        setSelected(selected.filter((_, j) => j !== i));
                      }}
                      className={`inline-flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-xl font-sarabun ${!run.feedback ? 'border-transparent bg-secondary' : inPlace ? 'border-success bg-success/10' : 'border-destructive bg-destructive/10'}`}
                    >
                      {label}
                      {!run.feedback ? (
                        <X className="w-3 h-3" />
                      ) : inPlace ? (
                        <Check className="w-4 h-4 text-success" />
                      ) : (
                        <X className="w-4 h-4 text-destructive" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          )}
          {exercise.kind !== 'recall' && (
            <div
              className={exercise.kind === 'order' ? 'flex flex-wrap gap-3' : 'grid gap-3'}
              role="group"
              aria-label="Answer choices"
            >
              {exercise.options.map((option, i) => {
                const chosen = (run.feedback?.selected ?? selected).includes(option.id);
                const graded = Boolean(run.feedback) && exercise.kind === 'choice';
                const right = graded && exercise.answer.includes(option.id);
                const wrong = graded && chosen && !right;
                const tone = right
                  ? 'border-success bg-success/10'
                  : wrong
                    ? 'border-destructive bg-destructive/10'
                    : chosen
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-card hover:border-primary/50';
                return (
                  <button
                    key={option.id}
                    disabled={busy || Boolean(run.feedback) || (exercise.kind === 'order' && chosen)}
                    aria-pressed={chosen}
                    onClick={() => {
                      setSelected(exercise.kind === 'order' ? [...selected, option.id] : [option.id]);
                    }}
                    className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left transition-colors disabled:cursor-default ${tone} ${exercise.kind === 'order' && chosen ? 'opacity-40' : ''}`}
                  >
                    {exercise.kind === 'choice' && (
                      <span className="w-7 h-7 border border-border rounded-lg flex items-center justify-center text-xs text-muted-foreground shrink-0">
                        {String.fromCharCode(65 + i)}
                      </span>
                    )}
                    <span className="font-sarabun text-lg leading-relaxed">{option.label}</span>
                    {!graded && chosen && exercise.kind === 'choice' && (
                      <Check className="w-5 h-5 text-primary ml-auto shrink-0" />
                    )}
                    {right && (
                      <Check role="img" aria-label="Correct answer" className="w-5 h-5 text-success ml-auto shrink-0" />
                    )}
                    {wrong && (
                      <X
                        role="img"
                        aria-label="Your pick, not correct"
                        className="w-5 h-5 text-destructive ml-auto shrink-0"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {run.hintUsed && !run.feedback && (
            <div role="note" className="rounded-2xl bg-warning/10 border border-warning/20 p-4 text-sm leading-relaxed">
              <span className="font-bold">A little help: </span>
              {exercise.hint}
            </div>
          )}
          {run.feedback ? (
            <div
              ref={feedbackPanel}
              tabIndex={-1}
              role="status"
              className={`rounded-2xl border p-5 outline-none ${run.feedback.correct ? feedbackRight : feedbackWrong}`}
            >
              <h2 className="font-bold text-lg">
                {run.feedback.correct
                  ? 'You’ve got it.'
                  : exercise.kind === 'recall'
                    ? 'Say it once more.'
                    : 'Let’s work this one out.'}
              </h2>
              {!run.feedback.correct && exercise.kind === 'order' && !exercise.reveal && (
                <p className="font-sarabun text-xl mt-2">{answerLabels}</p>
              )}
              {exercise.reveal && (
                <div className="mt-3">
                  <RevealCard reveal={exercise.reveal} />
                </div>
              )}
              {exercise.explanation && <p className="text-sm leading-relaxed mt-2">{exercise.explanation}</p>}
              <button
                onClick={() => void act({ type: 'continue' })}
                disabled={busy}
                className="mt-4 w-full rounded-xl bg-primary text-primary-foreground font-bold p-3 disabled:opacity-60"
              >
                {run.feedback.correct ? (run.index + 1 === count ? 'See my progress' : 'Continue') : 'Try that again'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {exercise.kind !== 'recall' ? (
                <button
                  onClick={() => void act({ type: 'answer', selected })}
                  disabled={busy || selected.length === 0}
                  className="w-full rounded-2xl bg-primary text-primary-foreground p-4 font-bold disabled:opacity-40"
                >
                  {busy ? 'Saving…' : 'Check my answer'}
                </button>
              ) : !revealed ? (
                <button
                  onClick={() => {
                    setRevealed(true);
                  }}
                  className="w-full rounded-2xl bg-primary text-primary-foreground p-4 font-bold"
                >
                  Show the answer
                </button>
              ) : (
                <>
                  <div
                    ref={focusOnReveal}
                    tabIndex={-1}
                    className="rounded-2xl border border-border bg-card p-5 outline-none"
                  >
                    {exercise.reveal && <RevealCard reveal={exercise.reveal} />}
                  </div>
                  <div className="grid grid-cols-2 gap-3" role="group" aria-label="How did it go?">
                    {(['no', 'yes'] as const).map(answer => (
                      <button
                        key={answer}
                        onClick={() => void rateRecall(answer)}
                        disabled={busy}
                        className={`rounded-2xl p-4 font-bold disabled:opacity-60 ${answer === 'yes' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
                      >
                        {exercise.options.find(option => option.id === answer)?.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button
                onClick={() => void act({ type: 'hint' })}
                disabled={busy || run.hintUsed || revealed}
                className="w-full inline-flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground disabled:opacity-50"
              >
                <Lightbulb className="w-4 h-4" />
                Give me a hint
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export function GuidedStudyPage() {
  const { missionId } = useParams();
  const [params] = useSearchParams();
  const dayId = params.get('day');
  const day = dayId ? COURSE_DAYS.find(item => item.id === dayId && item.missionId === missionId) : undefined;
  const userStats = useLiveQuery(() => db.userStats.get(1));
  if (!day)
    return (
      <div className="p-6 text-center">
        <h1 className="text-xl font-bold">Lesson not found</h1>
        <Link to="/course" className="inline-block mt-4 text-primary">
          Open your course
        </Link>
      </div>
    );
  return (
    <GuidedLesson
      key={day.id}
      mission={getDayMission(day)}
      progressId={day.id}
      dayLabel={`Day ${String(day.day)}`}
      nextDay={day.day < (userStats?.courseDuration ?? 45) ? COURSE_DAYS[day.day] : undefined}
      isReview={day.kind !== 'lesson'}
    />
  );
}
