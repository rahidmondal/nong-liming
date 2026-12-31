import { useState } from 'react';
import { useTTS } from '@/hooks/useTTS';
import { PhraseAudio } from './ListenButton';
import { PracticeLinks } from './PracticeLinks';
import type { CourseNotesContent, Exercise, Phrase } from './missionTypes';

function PhraseList({ phrases, covered = false }: { phrases: Phrase[]; covered?: boolean }) {
  return (
    <ul className="grid sm:grid-cols-2 gap-3">
      {phrases.map(phrase => (
        <li key={phrase.thai + phrase.en} className="rounded-2xl border border-border bg-card p-4 space-y-2">
          {covered ? (
            <p lang="th" className="text-3xl font-sarabun leading-relaxed">
              {phrase.thai}
            </p>
          ) : (
            <>
              <p className="text-lg font-semibold">{phrase.rom}</p>
              <p>{phrase.en}</p>
              <p lang="th" className="text-xl font-sarabun leading-relaxed text-muted-foreground">
                {phrase.thai}
              </p>
              <PhraseAudio thai={phrase.thai} romanization={phrase.rom} />
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

function RuleList({ rules }: { rules: string[] }) {
  return (
    <ul className="space-y-2 list-disc pl-5 text-sm leading-relaxed">
      {rules.map(rule => (
        <li key={rule}>{rule}</li>
      ))}
    </ul>
  );
}

function PracticePlan({ drill }: { drill: string[] }) {
  return (
    <details className="rounded-2xl border border-border bg-card p-4">
      <summary className="font-semibold cursor-pointer">Practice plan for today</summary>
      <ol className="mt-3 space-y-2 list-decimal pl-5 text-sm leading-relaxed">
        {drill.map(step => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </details>
  );
}

export function CourseNotes({ course, brief = false }: { course: CourseNotesContent; brief?: boolean }) {
  const [covered, setCovered] = useState(false);
  const { isAvailable } = useTTS('th-TH', 0.8);
  return (
    <div className="space-y-6">
      {brief && (
        <p className="text-muted-foreground leading-relaxed">
          See what you remember. Try each question first, then open the lesson or a hint whenever you need help.
        </p>
      )}
      {!isAvailable && (
        <p className="rounded-2xl bg-muted/50 p-4 text-sm">
          This device has no Thai voice, so the lesson shows sounds in Latin letters. Add a Thai voice in your device
          settings to hear the words.
        </p>
      )}
      {!brief && (
        <details open={course.day === 1} className="rounded-2xl border border-border bg-card p-4">
          <summary className="font-semibold cursor-pointer">How to read the Latin letters</summary>
          <dl className="mt-3 grid gap-2 text-sm">
            {course.romanizationKey.map(item => (
              <div key={item.symbol} className="flex gap-3">
                <dt className="font-semibold w-24 shrink-0">{item.symbol}</dt>
                <dd className="text-muted-foreground">{item.soundsLike}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      {!brief && course.speak.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold">Say it</h2>
          <p className="text-sm text-muted-foreground">Learn these by ear. You do not need to read the Thai letters.</p>
          <PhraseList phrases={course.speak} />
        </section>
      )}
      {!brief && course.symbols.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold">New letters and signs</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {course.symbols.map(symbol => (
              <li key={symbol.thai} className="rounded-2xl border border-border bg-card p-4 space-y-1">
                <p lang="th" className="text-4xl font-sarabun leading-relaxed">
                  {symbol.thai}
                </p>
                <p className="font-semibold">{symbol.sound}</p>
                <p className="text-sm text-muted-foreground">
                  {symbol.name}
                  {symbol.class && ` · ${symbol.class} class`}
                </p>
                <p className="text-sm leading-relaxed">{symbol.tip}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {course.rules.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold">Good to know</h2>
          <RuleList rules={course.rules} />
        </section>
      )}
      {!brief && course.read.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Read it</h2>
            <button
              type="button"
              aria-pressed={covered}
              onClick={() => {
                setCovered(!covered);
              }}
              className="rounded-xl bg-muted px-3 py-2 text-sm"
            >
              {covered ? 'Show the answers' : 'Cover the answers'}
            </button>
          </div>
          <p className="text-sm text-muted-foreground">These use only letters you have already met.</p>
          <PhraseList phrases={course.read} covered={covered} />
        </section>
      )}
      {course.drill.length > 0 && <PracticePlan drill={course.drill} />}
      {!brief && <PracticeLinks mission={{ course }} />}
    </div>
  );
}

export function RevealCard({ reveal }: { reveal: NonNullable<Exercise['reveal']> }) {
  return (
    <div className="space-y-2">
      {reveal.romanization && <p className="text-2xl font-semibold">{reveal.romanization}</p>}
      {reveal.thai && (
        <p lang="th" className="text-2xl font-sarabun leading-relaxed">
          {reveal.thai}
        </p>
      )}
      <p className="leading-relaxed">{reveal.meaning}</p>
      {reveal.thai && reveal.romanization && <PhraseAudio thai={reveal.thai} romanization={reveal.romanization} />}
    </div>
  );
}
