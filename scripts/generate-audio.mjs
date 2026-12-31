import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.elevenlabs.io/v1';
const MODEL = process.env.ELEVENLABS_MODEL_ID ?? 'eleven_v4';
const VOICE = process.env.ELEVENLABS_VOICE_ID ?? 'EXAVITQu4vr4xnSDxMaL';
const FORMAT = 'mp3_44100_128';
const DEFAULT_MAX_CHARS = 1000;

function argument(name) {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

function speechVariants(thai) {
  return thai
    .split(' / ')
    .map(part => part.replaceAll('…', ' ').replace(/\s+/g, ' ').trim())
    .filter(part => /[ก-ฮ๐-๙]/.test(part) && !/[–◌]/.test(part));
}

function courseTexts() {
  const content = JSON.parse(readFileSync(join(root, 'src/features/guidedStudy/course/courseContent.json'), 'utf8'));
  const texts = new Set();
  for (const day of content.days) {
    for (const item of [...day.speak, ...day.read, ...day.newSymbols]) {
      for (const text of speechVariants(item.thai)) texts.add(text);
    }
  }
  return [...texts];
}

function fileName(text) {
  return `${createHash('sha1').update([MODEL, VOICE, text].join('\0')).digest('hex').slice(0, 12)}.mp3`;
}

function selection(all, only) {
  if (/^\d+$/.test(only)) return all.slice(0, Number(only));
  return only
    .split(',')
    .map(text => text.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

async function remainingCredits(key) {
  const response = await fetch(`${API}/user/subscription`, { headers: { 'xi-api-key': key } });
  if (!response.ok) return `unknown (subscription read returned ${String(response.status)})`;
  const plan = await response.json();
  return `${String(plan.character_limit - plan.character_count)} of ${String(plan.character_limit)}`;
}

async function synthesize(key, text) {
  const response = await fetch(`${API}/text-to-speech/${VOICE}?output_format=${FORMAT}`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: MODEL, language_code: 'th' }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`ElevenLabs returned ${String(response.status)} for "${text}": ${detail.slice(0, 300)}`);
  }
  const charged = Number(response.headers.get('x-character-count') ?? text.length);
  return { audio: Buffer.from(await response.arrayBuffer()), charged };
}

function characterCount(texts) {
  return texts.reduce((sum, text) => sum + text.length, 0);
}

async function main() {
  const all = courseTexts();
  const dryRun = process.argv.includes('--dry-run');
  const only = argument('--only');
  if (!only && !dryRun) throw new Error('Pass --dry-run, or --only <count|comma-separated Thai texts>.');
  const maxChars = Number(argument('--max-chars') ?? DEFAULT_MAX_CHARS);
  if (!Number.isFinite(maxChars) || maxChars <= 0) throw new Error('--max-chars must be a number above 0.');
  const out = resolve(argument('--out') ?? join(root, 'public/audio'));
  const manifestPath = resolve(
    argument('--manifest') ??
      (argument('--out') ? join(out, 'manifest.json') : join(root, 'src/lib/audio-manifest.json')),
  );
  const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};
  const selected = [...new Set(only ? selection(all, only) : all)];
  const pending = process.argv.includes('--force') ? selected : selected.filter(text => !Object.hasOwn(manifest, text));
  const characters = characterCount(pending);
  if (dryRun) {
    console.info(
      `${String(pending.length)} of ${String(selected.length)} selected texts would be generated, ${String(characters)} characters (cap ${String(maxChars)}).`,
    );
    return;
  }
  if (pending.length === 0) {
    console.info('Nothing to generate. Pass --force to regenerate.');
    return;
  }
  if (characters > maxChars) {
    throw new Error(
      `${String(characters)} characters exceeds the cap of ${String(maxChars)}. Narrow --only or raise --max-chars.`,
    );
  }
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error('ELEVENLABS_API_KEY is not set.');
  mkdirSync(out, { recursive: true });
  console.info(`Model ${MODEL}, voice ${VOICE}. Credits before: ${await remainingCredits(key)}.`);
  let total = 0;
  for (const text of pending) {
    const name = fileName(text);
    const { audio, charged } = await synthesize(key, text);
    writeFileSync(join(out, name), audio);
    manifest[text] = name;
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    total += charged;
    console.info(`${name}  ${text}  (${String(charged)} characters)`);
  }
  console.info(`Characters used: ${String(total)}. Credits after: ${await remainingCredits(key)}.`);
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
