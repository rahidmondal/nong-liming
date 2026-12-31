import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlaybackSpeedContext } from '@/hooks/usePlaybackSpeed';
import { ListenButton, ListeningCue } from '../ListenButton';

vi.mock('@/lib/audio-manifest.json', () => ({ default: { ขอบคุณค่ะ: 'thanks.mp3' } }));

let rates: number[];

beforeEach(() => {
  rates = [];
  vi.stubGlobal(
    'Audio',
    class {
      playbackRate = 1;
      pause = vi.fn();
      play() {
        rates.push(this.playbackRate);
        return Promise.resolve();
      }
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('ListenButton', () => {
  it('plays at the shared playback speed', () => {
    render(
      <PlaybackSpeedContext value={1.5}>
        <ListenButton text="ขอบคุณค่ะ" />
      </PlaybackSpeedContext>,
    );
    act(() => {
      fireEvent.click(screen.getByRole('button'));
    });
    expect(rates).toEqual([1.5]);
  });

  it('keeps the romanization in the listening cue when a bundled file exists but there is no Thai voice', () => {
    render(<ListeningCue text="ขอบคุณค่ะ" romanization="khàawp-khun khâ" />);
    expect(screen.getByText('khàawp-khun khâ')).toBeTruthy();
    expect(screen.getByRole('button').hasAttribute('disabled')).toBe(false);
  });
});
