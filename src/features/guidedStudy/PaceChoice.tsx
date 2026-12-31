import type { CourseDuration } from './coursePlan';

export const PACES = [
  { value: 30, label: '30 days', detail: 'The core course' },
  { value: 45, label: '45 days', detail: 'Core plus deeper reading' },
] as const satisfies readonly { value: CourseDuration; label: string; detail: string }[];

export function PaceChoice({
  value,
  onChange,
  disabled = false,
}: {
  value: CourseDuration;
  onChange: (value: CourseDuration) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Course length">
        {PACES.map(pace => (
          <button
            key={pace.value}
            type="button"
            onClick={() => {
              onChange(pace.value);
            }}
            disabled={disabled}
            aria-pressed={value === pace.value}
            className={`rounded-2xl px-2 py-3 border-2 transition-colors disabled:opacity-60 ${value === pace.value ? 'border-primary bg-primary/10' : 'border-transparent bg-muted/50 hover:border-primary/30'}`}
          >
            <span className="block font-bold text-lg">{pace.label}</span>
            <span className="block text-xs text-muted-foreground mt-1">{pace.detail}</span>
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        Both start by ear and add a few letters at a time. Days 31–45 finish the sound system and rare spellings. You
        can change this later in Settings, and take breaks whenever you need.
      </p>
    </div>
  );
}
