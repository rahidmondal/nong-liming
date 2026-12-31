import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://openrouter.ai/api/v1';
const DRAFTER = process.env.DRAFT_MODEL ?? 'google/gemini-3.8-flash';
const CHECKER = process.env.CHECK_MODEL ?? 'anthropic/claude-sonnet-5.6';
const BUDGET = Number(process.env.DRAFT_BUDGET_USD ?? '0.5');
const MAX_TOKENS = 4000;

function argument(name) {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

function dayRange(value) {
  const [from, to = from] = value.split('-').map(Number);
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to < from) throw new Error(`Bad --days ${value}`);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

function thaiChars(text) {
  return [...text].filter(char => /[\u0E00-\u0E7F]/.test(char));
}

let prices = new Map();
let spent = 0;

async function loadPrices() {
  const response = await fetch(`${API}/models`);
  if (!response.ok) throw new Error(`Model list returned ${String(response.status)}`);
  const { data } = await response.json();
  prices = new Map(data.map(model => [model.id, model.pricing]));
  for (const id of [DRAFTER, CHECKER]) {
    if (!prices.has(id)) throw new Error(`Unknown model ${id}`);
    const pricing = prices.get(id);
    if (!isPrice(pricing?.prompt) || !isPrice(pricing?.completion)) throw new Error(`Unusable pricing for ${id}`);
  }
}

function isPrice(value) {
  if (value === undefined || value === null || value === '') return false;
  return Number.isFinite(Number(value)) && Number(value) >= 0;
}

function worstCase(model, prompt) {
  const pricing = prices.get(model);
  return Buffer.byteLength(prompt, 'utf8') * Number(pricing.prompt) + MAX_TOKENS * Number(pricing.completion);
}

function parseJson(text) {
  const body = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  return JSON.parse(body.slice(body.indexOf('{'), body.lastIndexOf('}') + 1));
}

async function ask(key, model, system, user) {
  const ceiling = worstCase(model, system + user);
  if (spent + ceiling > BUDGET) {
    throw new Error(`Budget stop: spent $${spent.toFixed(4)}, next call could cost up to $${ceiling.toFixed(4)}.`);
  }
  const response = await fetch(`${API}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      max_tokens: MAX_TOKENS,
      temperature: 0.4,
      usage: { include: true },
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`${model} returned ${String(response.status)}: ${detail.slice(0, 300)}`);
  }
  const result = await response.json();
  const cost = isPrice(result.usage?.cost) ? Number(result.usage.cost) : ceiling;
  spent += cost;
  return { json: parseJson(result.choices[0].message.content), cost, usage: result.usage };
}

const DRAFT_SYSTEM = `You write practice material for a 45-day Thai course for English speakers.
Romanization standard (use it exactly): tone marks on the first vowel letter of each syllable (none = mid, à low, â falling, á high, ǎ rising); long vowels doubled (aa, ii, uu, ee, oo, aae, aaw, euu, ooe); unaspirated g, j, dt, bp; aspirated kh, ch, th, ph; อ vowel = aw/aaw; syllables joined by hyphens. Examples: sà-wàt-dii khráp, khàawp-khun khâ, mâi bpen rai, thâo-rài.
Every tone mark you write must follow the Thai spelling: consonant class, live or dead syllable, vowel length and tone mark.
Answer with one JSON object only.`;

const CHECK_SYSTEM = `You are a native-level Thai teacher reviewing drafted course material for English-speaking beginners.
Check every Thai string for spelling, natural modern usage, tone marks in the romanization (class, live/dead, vowel length, tone mark), romanization standard (tones on the first vowel letter, doubled long vowels, g/j/dt/bp unaspirated, kh/ch/th/ph aspirated, aw/aaw for the อ vowel), translation accuracy, and whether a question truly tests the item in a new way.
List only real problems. Answer with one JSON object only: {"issues":[{"where":"question 2 / reading","problem":"...","severity":"error|warning","fix":"..."}],"summary":"one sentence"}`;

function draftPrompt(day, taughtPhrases, letters, wholeWordMode) {
  return JSON.stringify(
    {
      task: [
        'Draft 4 new recall questions that test this day’s items in a different way from the existing questions (for example: choose the right reply in a situation, spot the wrong tone, pick the polite form, fill the missing word). Each has prompt, answer, and the Thai items it tests.',
        wholeWordMode
          ? 'Draft one short real-life reading text (a sign, a menu line or a LINE chat message, 1-3 lines). No letters have been taught yet, so use ONLY phrases from taughtPhrases, exactly as written, as whole words.'
          : 'Draft one short real-life reading text (a sign, a menu line or a LINE chat message, 1-3 lines) that uses ONLY the Thai letters and signs in lettersTaught plus whole phrases from taughtPhrases.',
      ],
      outputShape: {
        questions: [{ prompt: '', answer: '', tests: ['Thai item'], romanization: '' }],
        reading: { kind: 'sign|menu|LINE message', thai: '', romanization: '', english: '', note: '' },
      },
      day: day.day,
      todaySpeak: day.speak,
      todayRead: day.read,
      existingQuestions: day.check,
      rules: day.newRules,
      lettersTaught: letters,
      taughtPhrases,
    },
    null,
    2,
  );
}

async function main() {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('OPENROUTER_API_KEY is not set.');
  if (!Number.isFinite(BUDGET) || BUDGET <= 0) throw new Error('DRAFT_BUDGET_USD must be a number above 0.');
  const days = dayRange(argument('--days') ?? '1-3');
  const target = argument('--out') ?? process.env.DRAFT_OUT_DIR;
  if (!target) throw new Error('Pass --out <dir> or set DRAFT_OUT_DIR.');
  const out = resolve(target);
  mkdirSync(out, { recursive: true });
  await loadPrices();
  const content = JSON.parse(readFileSync(join(root, 'src/features/guidedStudy/course/courseContent.json'), 'utf8'));
  const summary = { drafter: DRAFTER, checker: CHECKER, budgetUsd: BUDGET, days: [] };
  try {
    for (const number of days) {
      const day = content.days[number - 1];
      const earlier = content.days.slice(0, number);
      const letters = earlier.flatMap(item => item.newSymbols.map(symbol => symbol.thai));
      const taughtPhrases = earlier.flatMap(item => [...item.speak, ...item.read]);
      const wholeWordMode = letters.length === 0;
      const allowed = new Set(thaiChars((wholeWordMode ? taughtPhrases.map(p => p.thai) : letters).join('')));
      const draft = await ask(key, DRAFTER, DRAFT_SYSTEM, draftPrompt(day, taughtPhrases, letters, wholeWordMode));
      const readingThai = String(draft.json.reading?.thai ?? '');
      const untaught = [...new Set(thaiChars(readingThai).filter(char => !allowed.has(char)))];
      const file = join(out, `day-${String(number).padStart(2, '0')}.json`);
      const drafted = {
        day: number,
        wholeWordMode,
        draft: draft.json,
        untaughtCharactersInReading: untaught,
        cost: { draftUsd: draft.cost },
      };
      writeFileSync(file, `${JSON.stringify(drafted, null, 2)}\n`);
      const check = await ask(
        key,
        CHECKER,
        CHECK_SYSTEM,
        JSON.stringify({ day: number, taughtPhrases, lettersTaught: letters, draft: draft.json }, null, 2),
      );
      const issues = Array.isArray(check.json.issues) ? check.json.issues : [];
      const record = { ...drafted, crossCheck: check.json, cost: { draftUsd: draft.cost, checkUsd: check.cost } };
      writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
      summary.days.push({ day: number, flags: issues.length + (untaught.length > 0 ? 1 : 0), untaught });
      console.info(
        `Day ${String(number)}: ${String(issues.length)} cross-check issues, ${String(untaught.length)} untaught characters, spent $${spent.toFixed(4)}`,
      );
    }
  } finally {
    summary.totalUsd = spent;
    writeFileSync(join(out, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`);
  }
  console.info(`Total cost $${spent.toFixed(4)}. Drafts in ${out}`);
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
