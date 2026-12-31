import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bundledAudioUrl, hasBundledAudio } from '@/lib/bundled-audio';
import { useTTS } from '@/hooks/useTTS';

vi.mock('@/lib/audio-manifest.json', () => ({ default: { ขอบคุณค่ะ: 'thanks.mp3' } }));

class MockAudio {
  static created: MockAudio[] = [];
  static failNext = false;
  src: string;
  playbackRate = 1;
  onplaying: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  pause = vi.fn();
  constructor(src: string) {
    this.src = src;
    MockAudio.created.push(this);
  }
  play() {
    return MockAudio.failNext ? Promise.reject(new Error('blocked')) : Promise.resolve();
  }
}

let spoken: string[];

beforeEach(() => {
  MockAudio.created = [];
  MockAudio.failNext = false;
  spoken = [];
  vi.stubGlobal('Audio', MockAudio);
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      text: string;
      constructor(text: string) {
        this.text = text;
      }
    },
  );
  vi.stubGlobal(
    'speechSynthesis',
    Object.assign(new EventTarget(), {
      getVoices: () => [{ lang: 'th-TH', name: 'Google Thai', default: false, localService: true, voiceURI: 'th' }],
      speak: (utterance: { text: string }) => {
        spoken.push(utterance.text);
      },
      cancel: vi.fn(),
    }),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('bundled audio', () => {
  it('looks up manifest entries by normalized Thai text', () => {
    expect(bundledAudioUrl(' ขอบคุณค่ะ ')).toBe(`${import.meta.env.BASE_URL}audio/thanks.mp3`);
    expect(bundledAudioUrl('สวัสดี')).toBeNull();
    expect(hasBundledAudio()).toBe(true);
    expect(hasBundledAudio({})).toBe(false);
  });

  it('plays the bundled file at the requested speed and uses speech for other text', () => {
    const { result } = renderHook(() => useTTS('th-TH', 1.25));
    act(() => {
      result.current.speak('ขอบคุณค่ะ');
    });
    expect(MockAudio.created).toHaveLength(1);
    expect(MockAudio.created[0]).toMatchObject({
      src: `${import.meta.env.BASE_URL}audio/thanks.mp3`,
      playbackRate: 1.25,
    });
    expect(spoken).toEqual([]);
    act(() => {
      result.current.speak('สวัสดี');
    });
    expect(MockAudio.created[0].pause).toHaveBeenCalled();
    expect(spoken).toEqual(['สวัสดี']);
  });

  it('falls back to speech when the file cannot play', async () => {
    MockAudio.failNext = true;
    const { result } = renderHook(() => useTTS());
    await act(async () => {
      result.current.speak('ขอบคุณค่ะ');
      await Promise.resolve();
    });
    expect(spoken).toEqual(['ขอบคุณค่ะ']);
  });
});
