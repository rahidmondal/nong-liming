import { useCallback, useEffect, useRef, useState } from 'react';
import { bundledAudioUrl } from '@/lib/bundled-audio';

interface Playback {
  owner: object;
  halt?: () => void;
  finish: () => void;
}

// Speech synthesis has one queue for the whole page, shared by every Listen button.
let activePlayback: Playback | null = null;

function getSynthesis(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'
    ? ((window as Partial<Window>).speechSynthesis ?? null)
    : null;
}

function cancelPlayback() {
  const playback = activePlayback;
  playback?.finish();
  playback?.halt?.();
  getSynthesis()?.cancel();
}

function normalizedLanguage(lang: string): string {
  return lang.replaceAll('_', '-').toLowerCase();
}

function selectVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  const normalized = normalizedLanguage(lang);
  const exact = voices.filter(voice => normalizedLanguage(voice.lang) === normalized);
  const candidates =
    exact.length > 0
      ? exact
      : voices.filter(voice => normalizedLanguage(voice.lang).split('-')[0] === normalized.split('-')[0]);
  return candidates.find(voice => /google|microsoft/i.test(voice.name)) ?? candidates.at(0) ?? null;
}

export function useTTS(lang = 'th-TH', rate = 0.8) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => getSynthesis()?.getVoices() ?? []);
  const owner = useRef({});
  const voice = selectVoice(voices, lang);

  useEffect(() => {
    const synthesis = getSynthesis();
    if (!synthesis) return undefined;
    const updateVoices = () => {
      setVoices(synthesis.getVoices());
    };
    synthesis.addEventListener('voiceschanged', updateVoices);
    updateVoices();
    return () => {
      synthesis.removeEventListener('voiceschanged', updateVoices);
    };
  }, []);

  useEffect(() => {
    const currentOwner = owner.current;
    return () => {
      if (activePlayback?.owner === currentOwner) cancelPlayback();
    };
  }, [lang]);

  const speakWithSynthesis = useCallback(
    (text: string) => {
      const synthesis = getSynthesis();
      if (!synthesis) return;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang.replaceAll('_', '-');
      utterance.rate = rate;
      utterance.pitch = 1;
      utterance.voice = voice;

      const playback: Playback = {
        owner: owner.current,
        finish: () => {
          if (activePlayback !== playback) return;
          activePlayback = null;
          utterance.onstart = null;
          utterance.onend = null;
          utterance.onerror = null;
          setIsSpeaking(false);
        },
      };
      activePlayback = playback;
      utterance.onstart = () => {
        if (activePlayback === playback) setIsSpeaking(true);
      };
      utterance.onend = playback.finish;
      utterance.onerror = playback.finish;
      try {
        synthesis.speak(utterance);
      } catch {
        playback.finish();
      }
    },
    [lang, voice, rate],
  );

  const speak = useCallback(
    (text: string) => {
      const url = bundledAudioUrl(text);
      if (!url && !getSynthesis()) return;
      cancelPlayback();
      if (!text.trim()) return;
      if (!url) {
        speakWithSynthesis(text);
        return;
      }

      const audio = new Audio(url);
      audio.playbackRate = rate;
      const playback: Playback = {
        owner: owner.current,
        halt: () => {
          audio.pause();
        },
        finish: () => {
          if (activePlayback !== playback) return;
          activePlayback = null;
          audio.onplaying = null;
          audio.onended = null;
          audio.onerror = null;
          setIsSpeaking(false);
        },
      };
      const fallBack = () => {
        if (activePlayback !== playback) return;
        playback.finish();
        speakWithSynthesis(text);
      };
      activePlayback = playback;
      audio.onplaying = () => {
        if (activePlayback === playback) setIsSpeaking(true);
      };
      audio.onended = playback.finish;
      audio.onerror = fallBack;
      audio.play().catch(fallBack);
    },
    [rate, speakWithSynthesis],
  );

  const stop = useCallback(() => {
    cancelPlayback();
  }, []);

  return { speak, stop, isSpeaking, isAvailable: voice !== null };
}
