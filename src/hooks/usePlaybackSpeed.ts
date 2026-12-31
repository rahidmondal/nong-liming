import { createContext, useContext } from 'react';

export const DEFAULT_PLAYBACK_SPEED = 0.8;

export const PlaybackSpeedContext = createContext(DEFAULT_PLAYBACK_SPEED);

export function usePlaybackSpeed(): number {
  return useContext(PlaybackSpeedContext);
}
