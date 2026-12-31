import { useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { COURSE_DAYS, courseDayUrl } from '@/features/guidedStudy/coursePlan';
import { buttonPrimary, buttonSecondary, callout } from '@/lib/ui';
import { PREVIEW_SIGN } from './streetContent';
import { ThaiGlyphs } from './ThaiGlyphs';
import { analyseThai, firstLetterDay } from './thaiReading';

const PREVIEW = analyseThai(PREVIEW_SIGN);

function PreviewSign() {
  const reduce = useReducedMotion() ?? false;
  const [step, setStep] = useState(reduce ? 2 : 0);
  useEffect(() => {
    if (reduce) return undefined;
    const timer = window.setInterval(() => {
      setStep(current => (current > PREVIEW.length ? 0 : current + 1));
    }, 1100);
    return () => {
      window.clearInterval(timer);
    };
  }, [reduce]);
  const shown = Math.min(step, PREVIEW.length);
  const glyphs = PREVIEW.map((glyph, i) => ({ text: glyph.text, known: i < shown }));
  return (
    <figure className="m-0 flex flex-col items-center gap-3">
      <div className="rounded-xl border-4 border-[#6e1f1a] bg-[#b73a32] px-6 py-2 text-4xl font-bold leading-relaxed text-[#fffbed] shadow-[0_6px_0_rgba(0,0,0,0.18)]">
        <ThaiGlyphs glyphs={glyphs} />
      </div>
      <figcaption className="text-center text-sm text-muted-foreground" aria-live="off">
        {shown === PREVIEW.length
          ? 'ตลาด, dtà-làat: “market”. Readable!'
          : `You know ${String(shown)} of ${String(PREVIEW.length)} letters on this sign.`}
      </figcaption>
      {reduce && (
        <button
          type="button"
          className={buttonSecondary}
          onClick={() => {
            setStep(current => (current >= PREVIEW.length ? 0 : current + 1));
          }}
        >
          {shown >= PREVIEW.length ? 'Start again' : 'Learn the next letter'}
        </button>
      )}
    </figure>
  );
}

export function StreetIntro() {
  const day = firstLetterDay();
  const course = COURSE_DAYS.find(entry => entry.day === day);
  return (
    <section aria-labelledby="street-intro" className={`${callout} grid gap-6 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6`}>
      <div>
        <h2 id="street-intro" className="text-xl font-bold">
          Finish Day {day} to start reading the street
        </h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Every sign here is real Thai, and right now it is all a blur. Each letter you learn comes into focus on every
          sign that uses it, until whole signs turn readable.
        </p>
        {course && (
          <Link to={courseDayUrl(course)} className={`${buttonPrimary} mt-4`}>
            Go to Day {day}
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      <PreviewSign />
    </section>
  );
}
