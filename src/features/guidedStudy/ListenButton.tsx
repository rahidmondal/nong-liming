import { Volume2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTTS } from '@/hooks/useTTS';
import { db } from '@/lib/db';
import { bundledAudioUrl } from '@/lib/bundled-audio';
import { speechVariants } from './speech';

function usePlaybackSpeed(): number {
  return useLiveQuery(() => db.userStats.get(1))?.playbackSpeed ?? 0.8;
}

export function ListenButton({ text, name = text, label = 'Listen' }: { text: string; name?: string; label?: string }) {
  const { speak, isSpeaking, isAvailable } = useTTS('th-TH', usePlaybackSpeed());
  const canPlay = isAvailable || bundledAudioUrl(text) !== null;
  return (
    <button
      type="button"
      onClick={() => {
        speak(text);
      }}
      disabled={!canPlay || isSpeaking}
      className="inline-flex items-center gap-2 rounded-xl bg-muted px-3 py-2 text-sm disabled:opacity-60"
      aria-label={`Listen to ${name}`}
      title={canPlay ? 'Listen in Thai' : 'A Thai speech voice is not available on this device'}
    >
      <Volume2 className="w-4 h-4" />
      {!canPlay ? 'Thai audio unavailable' : isSpeaking ? 'Playing…' : label}
    </button>
  );
}

export function PhraseAudio({ thai, romanization }: { thai: string; romanization: string }) {
  const names = romanization.split(' / ');
  const { isAvailable } = useTTS('th-TH', 0.8);
  const variants = speechVariants(thai);
  if (variants.length === 0 || (!isAvailable && !variants.some(text => bundledAudioUrl(text) !== null))) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {variants.map((text, i) => (
        <ListenButton
          key={text}
          text={text}
          name={names.at(i) ?? text}
          label={variants.length > 1 ? names.at(i) : undefined}
        />
      ))}
    </div>
  );
}

export function ListeningCue({ text, romanization }: { text: string; romanization: string }) {
  const { isAvailable } = useTTS('th-TH', 0.8);
  const canPlay = isAvailable || bundledAudioUrl(text) !== null;
  return (
    <div className="rounded-2xl bg-card border border-border p-6 text-center space-y-3">
      <ListenButton text={text} name="the question" label="Play the sound" />
      {!canPlay && (
        <>
          <p className="text-2xl font-semibold">{romanization}</p>
          <p className="text-xs text-muted-foreground">No Thai voice on this device, so read the sound instead.</p>
        </>
      )}
    </div>
  );
}
