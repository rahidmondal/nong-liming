import type { ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { DEFAULT_PLAYBACK_SPEED, PlaybackSpeedContext } from '@/hooks/usePlaybackSpeed';
import { db } from '@/lib/db';

export function PlaybackSpeedProvider({ children }: { children: ReactNode }) {
  const speed = useLiveQuery(() => db.userStats.get(1))?.playbackSpeed ?? DEFAULT_PLAYBACK_SPEED;
  return <PlaybackSpeedContext value={speed}>{children}</PlaybackSpeedContext>;
}
