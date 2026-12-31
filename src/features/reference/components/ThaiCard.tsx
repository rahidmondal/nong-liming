import { useTTS } from '@/hooks/useTTS';
import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';

export interface ThaiCardProps {
  thaiChar: string;
  english: string;
  hindiEquiv?: string;
  romanization?: string;
  startSound?: string;
  finalSound?: string;
  audioText?: string;
  accentColor?: string;
}

import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';

export function ThaiCard({
  thaiChar,
  english,
  hindiEquiv,
  romanization,
  startSound,
  finalSound,
  audioText,
  accentColor,
}: ThaiCardProps) {
  const userStats = useLiveQuery(() => db.userStats.get(1));
  const { speak, stop, isSpeaking, isAvailable } = useTTS('th-TH', userStats?.playbackSpeed ?? 0.8);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSpeaking) stop();
    else speak(audioText ?? thaiChar);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="relative flex flex-col items-center justify-between p-4 rounded-2xl border cursor-default select-none min-h-[160px] overflow-hidden"
      style={{
        borderColor: accentColor ?? 'var(--border)',
        backgroundColor: accentColor ? `color-mix(in srgb, ${accentColor} 8%, var(--card))` : 'var(--card)',
      }}
    >
      {accentColor && (
        <span className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: accentColor }} />
      )}
      <div className="w-full flex justify-between items-start text-xs text-muted-foreground">
        <span className="flex flex-col font-medium">
          <span>{english}</span>
          {romanization && <span>{romanization}</span>}
        </span>
        {hindiEquiv && (
          <span className="font-medium text-right" title="Closest Hindi sound (approximate)">
            {hindiEquiv}
          </span>
        )}
      </div>
      <div className="w-full flex-1 flex items-center justify-center py-2 [container-type:inline-size]">
        <span
          className="text-5xl font-bold text-foreground leading-none whitespace-nowrap"
          style={
            thaiChar.length > 4 ? { fontSize: `min(3rem, ${String(Math.floor(160 / thaiChar.length))}cqi)` } : undefined
          }
        >
          {thaiChar}
        </span>
      </div>
      <div className="w-full flex justify-between items-end">
        <div className="text-xs text-muted-foreground">
          {startSound && (
            <span>
              <span className="font-semibold">start</span> {startSound}
            </span>
          )}
        </div>
        <button
          onClick={handleSpeak}
          disabled={!isAvailable}
          title={isAvailable ? 'Listen in Thai' : 'Thai speech voice unavailable on this device'}
          aria-label={`Speak ${thaiChar}`}
          className="p-1.5 rounded-full bg-primary/10 hover:bg-primary/25 text-primary transition-colors"
        >
          {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
        <div className="text-xs text-muted-foreground text-right">
          {finalSound && (
            <span>
              <span className="font-semibold">end</span> {finalSound}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
