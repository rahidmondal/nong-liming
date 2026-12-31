import { Check, X } from 'lucide-react';
import { answerRight, answerWrong } from '@/lib/ui';
import { ToneDiagram } from '../reference/components/ToneDiagram';

export type ToneOptionState = 'idle' | 'right' | 'wrong' | 'dim';

interface ToneOptionProps {
  type: 'mid' | 'low' | 'falling' | 'high' | 'rising';
  label: string;
  state: ToneOptionState;
  onClick: () => void;
}

const STATE_CLASSES: Record<ToneOptionState, string> = {
  idle: 'border-border bg-card hover:border-primary/50',
  right: answerRight,
  wrong: answerWrong,
  dim: 'border-border bg-card opacity-50',
};

export function ToneOption({ type, label, state, onClick }: ToneOptionProps) {
  return (
    <button
      type="button"
      disabled={state !== 'idle'}
      onClick={onClick}
      className={`relative w-full p-4 border-2 rounded-2xl flex flex-col items-center gap-3 transition-colors disabled:cursor-default ${STATE_CLASSES[state]}`}
    >
      <div className="w-16 h-8" aria-hidden="true">
        <ToneDiagram type={type} compact />
      </div>
      <span className="font-medium text-foreground capitalize">{label}</span>
      {state === 'right' && (
        <Check role="img" aria-label="Correct answer" className="absolute top-3 right-3 w-5 h-5 text-success" />
      )}
      {state === 'wrong' && (
        <X role="img" aria-label="Your pick, not correct" className="absolute top-3 right-3 w-5 h-5 text-destructive" />
      )}
    </button>
  );
}
