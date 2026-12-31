import { segmentedItem, segmentedList } from '@/lib/ui';

export type DifficultyLevel = 1 | 2 | 3 | 4;

interface DifficultySelectorProps {
  level: DifficultyLevel;
  setLevel: (level: DifficultyLevel) => void;
  disabled?: boolean;
}

const LEVELS: { level: DifficultyLevel; label: string }[] = [
  { level: 1, label: '1 letter' },
  { level: 2, label: '2 letters' },
  { level: 3, label: '3 letters' },
  { level: 4, label: '4+ letters' },
];

export function DifficultySelector({ level, setLevel, disabled = false }: DifficultySelectorProps) {
  return (
    <div className="w-full max-w-md mx-auto space-y-2">
      <p id="writing-size-label" className="text-sm font-semibold text-center">
        How much to write
      </p>
      <div className={segmentedList} role="radiogroup" aria-labelledby="writing-size-label">
        {LEVELS.map(item => (
          <button
            key={item.level}
            type="button"
            onClick={() => {
              setLevel(item.level);
            }}
            disabled={disabled}
            role="radio"
            aria-checked={level === item.level}
            className={`${segmentedItem(level === item.level)} px-2 disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
