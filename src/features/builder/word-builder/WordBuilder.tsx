import { composeSyllable } from './composeSyllable';
import { consonants } from '@/data/consonants';
import { tones } from '@/data/tones';
import { vowels } from '@/data/vowels';
import { useTTS } from '@/hooks/useTTS';
import type { ThaiConsonant, ThaiTone, ThaiVowel } from '@/types/alphabet';
import { motion } from 'framer-motion';
import { Check, ChevronDown, ChevronUp, Circle, RotateCcw, Volume2, X } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { PracticeSaveButton } from '@/components/PracticeSaveButton';
import { buttonPrimary, buttonSecondary, card } from '@/lib/ui';

const FINAL_CONSONANT_SOUNDS = new Set(['k', 't', 'p', 'n', 'm', 'ng', 'i', 'o/u']);

const finalConsonants = consonants.filter(c => FINAL_CONSONANT_SOUNDS.has(c.finalSound));

const builderVowels = vowels.filter(v => v.type !== 'special');

const toneMarks = tones.filter(t => t.thaiChar !== '');

interface SlotPickerProps {
  label: string;
  items: { id: string; thaiChar: string; label: string }[];
  selected: string | null;
  onSelect: (id: string | null) => void;
  accentColor: string;
  optional?: boolean;
}

function SlotPicker({ label, items, selected, onSelect, accentColor, optional = false }: SlotPickerProps) {
  const [expanded, setExpanded] = useState(false);
  const selectedItem = items.find(i => i.id === selected);
  const displayItems = expanded ? items : items.slice(0, 8);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accentColor }} />
          {label}
          {optional && <span className="text-xs text-muted-foreground font-normal">(optional)</span>}
        </h3>
        {selected && (
          <button
            onClick={() => {
              onSelect(null);
            }}
            className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1"
          >
            <X className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {displayItems.map(item => (
          <motion.button
            key={item.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              onSelect(selected === item.id ? null : item.id);
            }}
            aria-pressed={selected === item.id}
            className={`relative inline-flex min-w-12 h-12 items-center justify-center px-3 rounded-xl text-2xl font-sarabun transition-colors border ${
              selected === item.id
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card text-foreground border-border hover:border-primary/50'
            }`}
            title={item.label}
          >
            {item.thaiChar || '—'}
          </motion.button>
        ))}
      </div>

      {items.length > 8 && (
        <button
          onClick={() => {
            setExpanded(!expanded);
          }}
          className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors font-medium"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3 h-3" />
              Show less
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3" />
              Show all {items.length}
            </>
          )}
        </button>
      )}

      {selectedItem && (
        <p className="text-xs text-muted-foreground">
          Selected: <span className="font-medium">{selectedItem.label}</span>
        </p>
      )}
    </div>
  );
}

export function WordBuilder() {
  const [initialConsonant, setInitialConsonant] = useState<string | null>(null);
  const [selectedVowel, setSelectedVowel] = useState<string | null>(null);
  const [selectedTone, setSelectedTone] = useState<string | null>(null);
  const [finalConsonant, setFinalConsonant] = useState<string | null>(null);
  const { speak, isAvailable } = useTTS();

  const consonantItems = useMemo(
    () =>
      consonants.map((c: ThaiConsonant) => ({
        id: c.id,
        thaiChar: c.thaiChar,
        label: `${c.thaiName} [${c.class}]`,
      })),
    [],
  );

  const vowelItems = useMemo(
    () =>
      builderVowels.map((v: ThaiVowel) => ({
        id: v.id,
        thaiChar: v.thaiChar.replace('อ', '◌'),
        label: `${v.thaiName} — ${v.english}`,
      })),
    [],
  );

  const toneItems = useMemo(
    () =>
      toneMarks.map((t: ThaiTone) => ({
        id: t.id,
        thaiChar: `◌${t.thaiChar}`,
        label: t.thaiName,
      })),
    [],
  );

  const finalConsonantItems = useMemo(
    () =>
      finalConsonants.map((c: ThaiConsonant) => ({
        id: c.id,
        thaiChar: c.thaiChar,
        label: `${c.thaiName} [final: ${c.finalSound}]`,
      })),
    [],
  );

  const composition = useMemo(() => {
    const ic = consonants.find(c => c.id === initialConsonant);
    const v = builderVowels.find(v => v.id === selectedVowel);
    const t = toneMarks.find(t => t.id === selectedTone);
    const fc = finalConsonants.find(c => c.id === finalConsonant);

    return composeSyllable(ic?.thaiChar ?? '', v?.thaiChar ?? '', t?.thaiChar ?? '', fc?.thaiChar ?? '');
  }, [initialConsonant, selectedVowel, selectedTone, finalConsonant]);
  const composed = composition.text;
  const validation = useMemo(() => {
    const checks = [
      {
        label: 'Initial consonant',
        pass: Boolean(initialConsonant),
        required: true,
      },
      { label: 'Vowel', pass: Boolean(selectedVowel), required: true },
      { label: 'Tone mark', pass: Boolean(selectedTone), required: false },
      { label: 'Final consonant', pass: Boolean(finalConsonant), required: false },
    ];

    const requiredComplete = checks.filter(c => c.required).every(c => c.pass);
    const isValid = requiredComplete && composition.supported;

    return { checks, isValid };
  }, [initialConsonant, selectedVowel, selectedTone, finalConsonant]);

  const handleReset = useCallback(() => {
    setInitialConsonant(null);
    setSelectedVowel(null);
    setSelectedTone(null);
    setFinalConsonant(null);
  }, []);

  const handleSpeak = useCallback(() => {
    if (!composed || !composition.supported || !isAvailable) return;
    speak(composed);
  }, [composed, speak, composition.supported, isAvailable]);

  return (
    <div className="space-y-6">
      <motion.div layout className={`relative p-6 overflow-hidden ${card}`}>
        <div
          className={`absolute inset-0 opacity-10 transition-opacity duration-500 ${validation.isValid ? 'opacity-20' : 'opacity-0'}`}
          style={{
            background: 'radial-gradient(circle at center, var(--primary), transparent 70%)',
          }}
        />

        <div className="relative flex flex-col items-center gap-4">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2 font-semibold">Your syllable</p>
            <motion.div
              key={composed}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`text-7xl sm:text-8xl font-bold leading-none py-4 min-h-24 flex items-center justify-center ${
                composed ? 'text-foreground' : 'text-muted-foreground/30'
              }`}
            >
              {composed || '—'}
            </motion.div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSpeak}
              disabled={!composed || !composition.supported || !isAvailable}
              className={buttonPrimary}
            >
              <Volume2 className="w-4 h-4" />
              {isAvailable ? 'Listen' : 'Thai audio unavailable'}
            </button>
            <button onClick={handleReset} className={buttonSecondary}>
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>

          <div className="w-full text-center">
            <PracticeSaveButton kind="word" contentKey={composed} label={composed} disabled={!validation.isValid} />
          </div>
          <ul className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2" aria-label="What this syllable needs">
            {validation.checks.map(check => (
              <li
                key={check.label}
                className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl border transition-colors ${
                  check.pass ? 'border-success/40 bg-success/10 text-foreground' : 'border-border bg-muted/50 text-muted-foreground'
                }`}
              >
                {check.pass ? (
                  <Check className="w-3.5 h-3.5 shrink-0 text-success" aria-label="Done" />
                ) : (
                  <Circle className="w-3.5 h-3.5 shrink-0" aria-label={check.required ? 'Needed' : 'Optional'} />
                )}
                <span className="truncate">
                  {check.label}
                  {!check.pass && !check.required && <span className="sr-only"> (optional)</span>}
                </span>
              </li>
            ))}
          </ul>

          <motion.p
            key={validation.isValid ? 'valid' : 'invalid'}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-sm font-medium text-center ${validation.isValid ? 'text-success' : 'text-muted-foreground'}`}
          >
            {validation.isValid
              ? 'Spelling pattern assembled. Check a dictionary for meaning and pronunciation.'
              : initialConsonant && selectedVowel
                ? 'This combination needs a spelling rule this builder does not support yet. Try another vowel or remove the final or tone mark.'
                : 'Select an initial consonant and a vowel'}
          </motion.p>
        </div>
      </motion.div>

      <div className="space-y-5">
        <SlotPicker
          label="Initial consonant"
          items={consonantItems}
          selected={initialConsonant}
          onSelect={setInitialConsonant}
          accentColor="var(--primary)"
        />

        <SlotPicker
          label="Vowel"
          items={vowelItems}
          selected={selectedVowel}
          onSelect={setSelectedVowel}
          accentColor="var(--chart-1)"
        />

        <SlotPicker
          label="Tone mark"
          items={toneItems}
          selected={selectedTone}
          onSelect={setSelectedTone}
          accentColor="var(--chart-4)"
          optional
        />

        <SlotPicker
          label="Final consonant"
          items={finalConsonantItems}
          selected={finalConsonant}
          onSelect={setFinalConsonant}
          accentColor="var(--chart-3)"
          optional
        />
      </div>
    </div>
  );
}
