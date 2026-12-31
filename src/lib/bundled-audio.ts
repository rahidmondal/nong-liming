import manifest from './audio-manifest.json';

type AudioManifest = Record<string, string>;

const bundled: AudioManifest = manifest;

export function bundledAudioUrl(text: string, entries: AudioManifest = bundled): string | null {
  const file = entries[text.replace(/\s+/g, ' ').trim()];
  return file ? `${import.meta.env.BASE_URL}audio/${file}` : null;
}

export function hasBundledAudio(entries: AudioManifest = bundled): boolean {
  return Object.keys(entries).length > 0;
}
