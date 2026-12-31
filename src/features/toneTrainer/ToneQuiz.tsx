import { useTTS } from '@/hooks/useTTS';
import { Play, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonPrimary, buttonSecondary, card, feedbackRight, feedbackWrong } from '@/lib/ui';
import type { ToneQuestion } from './toneData';
import { ToneOption, type ToneOptionState } from './ToneOption';

interface ToneQuizProps {
  question: ToneQuestion;
  onNext: (correct: boolean) => void;
}

type Tone = ToneQuestion['tone'];

const TONES: Tone[] = ['mid', 'low', 'falling', 'high', 'rising'];

function optionState(tone: Tone, selected: Tone | null, answer: Tone): ToneOptionState {
  if (!selected) return 'idle';
  if (tone === answer) return 'right';
  if (tone === selected) return 'wrong';
  return 'dim';
}

export function ToneQuiz({ question, onNext }: ToneQuizProps) {
  const { speak, isSpeaking, isAvailable } = useTTS('th-TH');
  const [selectedTone, setSelectedTone] = useState<Tone | null>(null);
  const answered = useRef(false);
  const feedback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedTone(null);
    answered.current = false;
    const timer = setTimeout(() => {
      speak(question.syllable);
    }, 500);
    return () => {
      clearTimeout(timer);
    };
  }, [question, speak]);

  useEffect(() => {
    if (selectedTone) feedback.current?.focus();
  }, [selectedTone]);

  const handleSelect = (tone: Tone) => {
    if (answered.current || !isAvailable) return;
    answered.current = true;
    setSelectedTone(tone);
  };

  if (!isAvailable)
    return (
      <div role="status" className={`${card} p-6 space-y-3`}>
        <h2 className="text-lg font-bold">Thai audio is unavailable</h2>
        <p className="text-sm text-muted-foreground">
          This listening quiz needs a Thai speech voice on your device. You can still study the written tone rules.
        </p>
        <Link to="/reference?tab=tones" className="inline-block font-semibold text-primary">
          Read the tone rules →
        </Link>
      </div>
    );

  const correct = selectedTone === question.tone;

  return (
    <div className="w-full flex flex-col items-center gap-8">
      <div className="text-center space-y-4 w-full">
        <button
          type="button"
          onClick={() => {
            speak(question.syllable);
          }}
          className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center transition-colors ${
            isSpeaking ? 'bg-primary' : 'bg-primary/15 hover:bg-primary/25'
          }`}
          aria-label="Play audio"
        >
          <Play className={`w-10 h-10 ml-1 ${isSpeaking ? 'text-primary-foreground' : 'text-primary'}`} />
        </button>
        <p className="text-sm text-muted-foreground">Listen, then pick the tone you hear.</p>
      </div>

      <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-3" role="group" aria-label="Tone choices">
        {TONES.map(tone => (
          <div key={tone} className={tone === 'rising' ? 'col-span-2 sm:col-span-1 sm:col-start-2' : ''}>
            <ToneOption
              type={tone}
              label={tone}
              state={optionState(tone, selectedTone, question.tone)}
              onClick={() => {
                handleSelect(tone);
              }}
            />
          </div>
        ))}
      </div>

      {selectedTone && (
        <div
          ref={feedback}
          tabIndex={-1}
          role="status"
          className={`w-full rounded-2xl border p-5 outline-none ${correct ? feedbackRight : feedbackWrong}`}
        >
          <h2 className="font-bold text-lg">{correct ? 'You’ve got it.' : 'Not quite.'}</h2>
          <p className="mt-2 text-sm">
            You heard{' '}
            <span lang="th" className="font-sarabun text-2xl font-bold align-middle">
              {question.syllable}
            </span>{' '}
            <span className="text-muted-foreground">{question.romanization}</span>, a{' '}
            <span className="font-semibold">{question.tone}</span> tone.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                speak(question.syllable);
              }}
              className={buttonSecondary}
            >
              <Volume2 className="w-4 h-4" />
              Listen again
            </button>
            <button
              type="button"
              onClick={() => {
                onNext(correct);
              }}
              className={buttonPrimary}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
