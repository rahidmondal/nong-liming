import { ArrowRight, Coins, Eye } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Dialog } from '@/components/Dialog';
import { shortMeaning } from '@/features/guidedStudy/courseMissions';
import { ListenButton } from '@/features/guidedStudy/ListenButton';
import { speechVariants } from '@/features/guidedStudy/speech';
import { ThaiGlyphs } from '@/features/street/ThaiGlyphs';
import { readText } from '@/features/street/thaiReading';
import { answerRight, answerWrong, buttonPrimary, buttonSecondary, feedbackRight, feedbackWrong } from '@/lib/ui';
import { cn } from '@/lib/utils';
import type { Chore } from './journeyContent';
import { nextQuestion, startRun, takeHint, type ChoreQuestion } from './journeyQuestions';
import { answerChore } from './journeyRepository';

function ThaiText({ thai, known, className }: { thai: string; known: ReadonlySet<string>; className?: string }) {
  return (
    <span className={className}>
      <ThaiGlyphs glyphs={readText(thai, known).glyphs} />
      <span className="sr-only" lang="th">
        {thai}
      </span>
    </span>
  );
}

export function ChoreDialog({
  chore,
  questions,
  known,
  cityName,
  onFinish,
  onClose,
}: {
  chore: Chore;
  questions: ChoreQuestion[];
  known: ReadonlySet<string>;
  cityName: string;
  onFinish: () => Promise<'paid' | 'already'>;
  onClose: () => void;
}) {
  const [run, setRun] = useState(startRun);
  const [paid, setPaid] = useState(false);
  const [saving, setSaving] = useState(false);
  const [payError, setPayError] = useState(false);
  const [gradeError, setGradeError] = useState(false);
  const [alreadyPaid, setAlreadyPaid] = useState(false);
  const lock = useRef(false);
  const actionRef = useRef<HTMLButtonElement>(null);
  const firstOptionRef = useRef<HTMLButtonElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  const question = questions.at(run.index);
  const last = run.index === questions.length - 1;
  const wrong = !run.solved && run.tried.length > 0;

  useEffect(() => {
    if (run.solved) actionRef.current?.focus();
  }, [run.solved]);

  useEffect(() => {
    if (run.index > 0) firstOptionRef.current?.focus();
  }, [run.index]);

  useEffect(() => {
    if (paid || alreadyPaid) doneRef.current?.focus();
  }, [paid, alreadyPaid]);

  const pick = async (optionId: string) => {
    if (!question || lock.current || run.solved || run.tried.includes(optionId)) return;
    lock.current = true;
    try {
      const result = await answerChore(run, question, optionId);
      setRun(result.run);
      if (!result.saved) setGradeError(true);
    } finally {
      lock.current = false;
    }
  };

  const finish = async () => {
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    setPayError(false);
    try {
      if ((await onFinish()) === 'paid') setPaid(true);
      else setAlreadyPaid(true);
    } catch {
      setPayError(true);
    } finally {
      lock.current = false;
      setSaving(false);
    }
  };

  if (paid || alreadyPaid)
    return (
      <Dialog open onClose={onClose} title={paid ? 'Job done!' : 'Already paid today'} description={chore.title}>
        <div className="space-y-4 text-center">
          {paid ? (
            <p className="inline-flex items-center gap-2 rounded-full bg-success/10 px-4 py-2 text-lg font-bold text-success">
              <Coins className="h-5 w-5" />
              You earned {chore.pay} baht
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">You were already paid for this job today. Come back tomorrow.</p>
          )}
          <p className="text-sm text-muted-foreground">Your answers also count as revision for these words.</p>
          <button ref={doneRef} type="button" className={cn(buttonPrimary, 'w-full')} onClick={onClose}>
            Back to {cityName}
          </button>
        </div>
      </Dialog>
    );

  return (
    <Dialog open onClose={onClose} title={chore.title} description={chore.intro}>
      {question ? (
        <div className="space-y-4">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground">
            STEP {run.index + 1} OF {questions.length}
          </p>
          <p className="font-semibold">{question.prompt}</p>
          {question.cue && (
            <div className="space-y-3 rounded-2xl bg-muted/60 px-4 py-4 text-center">
              <ThaiText thai={question.cue.thai} known={known} className="block text-3xl font-bold leading-normal" />
              {run.hinted || run.solved ? (
                <p className="font-semibold">{question.cue.rom}</p>
              ) : (
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  onClick={() => {
                    setRun(takeHint(run));
                  }}
                >
                  <Eye className="h-4 w-4" />
                  Show how it sounds
                </button>
              )}
              <div className="flex justify-center">
                <ListenButton text={speechVariants(question.cue.thai).at(0) ?? question.cue.thai} name="the Thai" />
              </div>
            </div>
          )}
          <ul className="grid gap-2">
            {question.options.map((option, i) => {
              const tried = run.tried.includes(option.id);
              const right = run.solved && option.id === question.answer;
              return (
                <li key={option.id}>
                  <button
                    ref={i === 0 ? firstOptionRef : undefined}
                    type="button"
                    aria-disabled={run.solved || tried}
                    onClick={() => void pick(option.id)}
                    className={cn(
                      'w-full rounded-2xl border-2 border-border bg-card px-4 py-3 text-left transition-colors not-aria-disabled:hover:border-primary aria-disabled:cursor-default',
                      right && answerRight,
                      tried && !right && answerWrong,
                    )}
                  >
                    {option.thai ? (
                      <>
                        <ThaiText thai={option.thai} known={known} className="block text-xl font-bold leading-normal" />
                        <span className="block text-sm text-muted-foreground">{option.label}</span>
                      </>
                    ) : (
                      <span className="font-semibold">{option.label}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <div aria-live="polite">
            {run.solved && (
              <p className={cn('rounded-2xl border p-3 text-sm', feedbackRight)}>
                Right!
                {question.cue && ` ${question.cue.thai} (${question.cue.rom}) means “${shortMeaning(question.cue.en)}”.`}
              </p>
            )}
            {wrong && (
              <p className={cn('rounded-2xl border p-3 text-sm', feedbackWrong)}>Not quite. Try another answer.</p>
            )}
          </div>
          {gradeError && (
            <p role="alert" className="text-sm text-destructive">
              Your answer could not be saved to your reviews.
            </p>
          )}
          {payError && (
            <p role="alert" className="text-sm text-destructive">
              Your baht could not be saved. Please try again.
            </p>
          )}
          {run.solved && (
            <button
              ref={actionRef}
              type="button"
              className={cn(buttonPrimary, 'w-full')}
              disabled={saving}
              onClick={() => {
                if (last) void finish();
                else setRun(nextQuestion(run));
              }}
            >
              {last ? (saving ? 'Saving…' : `Finish and get ${String(chore.pay)} baht`) : 'Next'}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">This job is not ready yet. Come back after your next lesson.</p>
          <button type="button" className={cn(buttonSecondary, 'w-full')} onClick={onClose}>
            Close
          </button>
        </div>
      )}
    </Dialog>
  );
}
