import { STREET_SIGNS, type StreetSign } from '@/features/street/streetContent';
import type { CityId, PlaceId } from './journeyTypes';

export const RIDE_FARE = 20;
export const TRAIN_FARE = 900;
export const GATE_DAY = 15;
export const GATE_CHORES = 6;

export type ChoreType = 'talk' | 'read' | 'pay' | 'directions';

export type QuestionSpec =
  | { kind: 'meaning'; prompt: string; thai: string; near?: string[] }
  | { kind: 'reply'; prompt: string; cue?: string; thai: string; near?: string[] }
  | { kind: 'number'; prompt: string; from: string[] };

export interface Chore {
  id: string;
  place: PlaceId;
  type: ChoreType;
  title: string;
  intro: string;
  requiresDay: number;
  pay: number;
  questions: QuestionSpec[];
}

export interface SceneSign {
  sign: StreetSign;
  x: number;
  y: number;
  w: number;
}

export interface Place {
  id: PlaceId;
  name: string;
  blurb: string;
  signs: SceneSign[];
}

export interface City {
  id: CityId;
  name: string;
  how: string;
}

export type Milestone = 'prologue' | 'first-chore' | 'hundred' | 'explored' | 'day-15' | 'ticket';

export interface Message {
  id: Milestone;
  text: string;
  phrase?: { thai: string; rom: string; en: string };
}

export type PanelScene = 'festival' | 'meet' | 'words' | 'promise' | 'booking' | 'landing';

export interface ProloguePanel {
  scene: PanelScene;
  text: string;
  phrases?: { thai: string; rom: string; en: string }[];
}

export const NUMBER_VALUES: ReadonlyMap<string, number> = new Map([
  ['หนึ่ง', 1],
  ['สอง', 2],
  ['สาม', 3],
  ['สี่', 4],
  ['ห้า', 5],
  ['หก', 6],
  ['เจ็ด', 7],
  ['แปด', 8],
  ['เก้า', 9],
  ['สิบ', 10],
  ['สิบเอ็ด', 11],
  ['ยี่สิบ', 20],
  ['ร้อย', 100],
  ['สองร้อยห้าสิบ', 250],
  ['พัน', 1000],
]);

const SMALL_NUMBERS = ['หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า', 'สิบ'];
const DIRECTIONS = ['เลี้ยวซ้าย', 'เลี้ยวขวา', 'ตรงไป', 'จอดที่นี่', 'ที่นี่', 'ที่นั่น'];
const GREETINGS = ['สวัสดีครับ / สวัสดีค่ะ', 'ขอบคุณครับ / ขอบคุณค่ะ', 'ขอโทษครับ / ขอโทษค่ะ', 'ใช่', 'ไม่ใช่'];

function streetSign(id: string): StreetSign {
  const sign = STREET_SIGNS.find(entry => entry.id === id);
  if (!sign) throw new Error(`Unknown street sign ${id}`);
  return sign;
}

export const PLACES: Place[] = [
  {
    id: 'airport',
    name: 'The airport',
    blurb: 'Arrivals hall. Cold air, bright boards and a crowd of drivers by the doors.',
    signs: [
      { sign: streetSign('exit'), x: 60, y: 28, w: 15 },
      { sign: streetSign('toilet'), x: 8, y: 30, w: 14 },
    ],
  },
  {
    id: 'old-town',
    name: 'The old town',
    blurb: 'Old brick walls, a moat, and a temple gate with a golden roof behind it.',
    signs: [{ sign: streetSign('temple'), x: 44, y: 49, w: 12 }],
  },
  {
    id: 'market',
    name: 'The market',
    blurb: 'Stalls under bright awnings. Something smells amazing.',
    signs: [
      { sign: streetSign('market'), x: 40, y: 18, w: 20 },
      { sign: streetSign('noodles'), x: 4, y: 58, w: 18 },
      { sign: streetSign('price'), x: 28.5, y: 60, w: 18 },
      { sign: streetSign('coffee'), x: 80, y: 58, w: 14 },
    ],
  },
];

export const CITIES: City[] = [
  { id: 'chiang-mai', name: 'Chiang Mai', how: 'Where you landed' },
  { id: 'bangkok', name: 'Bangkok', how: 'Overnight train' },
  { id: 'pattaya', name: 'Pattaya', how: 'Bus' },
];

export const CHORES: Chore[] = [
  {
    id: 'airport-hello',
    place: 'airport',
    type: 'talk',
    title: 'Say hello at arrivals',
    intro: 'An airport worker smiles at you by the arrivals gate.',
    requiresDay: 1,
    pay: 20,
    questions: [
      {
        kind: 'reply',
        prompt: 'She says hello. Say it back.',
        thai: 'สวัสดีครับ / สวัสดีค่ะ',
        near: GREETINGS,
      },
      {
        kind: 'reply',
        prompt: 'She hands back your passport. Thank her.',
        thai: 'ขอบคุณครับ / ขอบคุณค่ะ',
        near: GREETINGS,
      },
    ],
  },
  {
    id: 'airport-hotel',
    place: 'airport',
    type: 'read',
    title: 'Find the hotel shuttle',
    intro: 'Boards line the wall by the exit. You need a ride to a hotel.',
    requiresDay: 11,
    pay: 35,
    questions: [
      { kind: 'meaning', prompt: 'What does this board say?', thai: 'โรงแรม' },
      { kind: 'meaning', prompt: 'A small sign at the shuttle stop says:', thai: 'รอ' },
    ],
  },
  {
    id: 'airport-ride',
    place: 'airport',
    type: 'directions',
    title: 'Get a ride into town',
    intro: 'A songthaew driver waves you over. Tell him where to go.',
    requiresDay: 13,
    pay: 50,
    questions: [
      {
        kind: 'reply',
        prompt: 'He asks where to. Start with “To …, please”.',
        thai: 'ไป…ครับ / ไป…ค่ะ',
        near: [...DIRECTIONS, '…อยู่ที่ไหน'],
      },
      {
        kind: 'reply',
        prompt: 'The road runs straight to the old town. Tell him: go straight.',
        thai: 'ตรงไป',
        near: DIRECTIONS,
      },
      { kind: 'reply', prompt: 'There is the city gate! Ask him to stop here.', thai: 'จอดที่นี่', near: DIRECTIONS },
    ],
  },
  {
    id: 'temple-sorry',
    place: 'old-town',
    type: 'talk',
    title: 'Oops at the temple gate',
    intro: 'Looking up at the golden roof, you step on someone’s foot.',
    requiresDay: 2,
    pay: 25,
    questions: [
      { kind: 'reply', prompt: 'Say sorry.', thai: 'ขอโทษครับ / ขอโทษค่ะ', near: [...GREETINGS, 'ไม่เป็นไร'] },
      { kind: 'meaning', prompt: 'He smiles and says:', thai: 'ไม่เป็นไร' },
    ],
  },
  {
    id: 'temple-student',
    place: 'old-town',
    type: 'talk',
    title: 'Chat with a student',
    intro: 'A student by the temple gate wants to practise talking with a visitor.',
    requiresDay: 3,
    pay: 30,
    questions: [
      {
        kind: 'reply',
        prompt: 'She asks you something. Pick your answer.',
        cue: 'คุณชื่ออะไรครับ / คุณชื่ออะไรคะ',
        thai: 'ผมชื่อ… / ฉันชื่อ…',
        near: ['สบายดี', 'แล้วคุณล่ะ', 'ยินดีที่ได้รู้จัก'],
      },
      {
        kind: 'reply',
        prompt: 'Then she asks:',
        cue: 'สบายดีไหมครับ / สบายดีไหมคะ',
        thai: 'สบายดี',
        near: ['ผมชื่อ… / ฉันชื่อ…', 'ไม่ใช่', 'ยินดีที่ได้รู้จัก'],
      },
      { kind: 'meaning', prompt: 'She waves goodbye and says:', thai: 'ยินดีที่ได้รู้จัก' },
    ],
  },
  {
    id: 'temple-visitor',
    place: 'old-town',
    type: 'directions',
    title: 'Help a lost visitor',
    intro: 'A visitor looks lost. You saw a toilet just inside the gate.',
    requiresDay: 12,
    pay: 40,
    questions: [
      { kind: 'meaning', prompt: 'She looks worried and says one word:', thai: 'ห้องน้ำ' },
      { kind: 'meaning', prompt: 'Then she adds:', thai: 'ที่ไหน' },
      { kind: 'reply', prompt: 'Point to the gate and tell her: over there.', thai: 'ที่นั่น', near: DIRECTIONS },
    ],
  },
  {
    id: 'market-change',
    place: 'market',
    type: 'pay',
    title: 'Count your change',
    intro: 'You buy a drink. The seller counts your change out loud.',
    requiresDay: 4,
    pay: 25,
    questions: [
      { kind: 'number', prompt: 'How many baht does she give back?', from: SMALL_NUMBERS },
      { kind: 'number', prompt: 'The next stall counts your change too. How many baht?', from: SMALL_NUMBERS },
    ],
  },
  {
    id: 'market-menu',
    place: 'market',
    type: 'read',
    title: 'Read the menu',
    intro: 'A food stall has a hand-written board.',
    requiresDay: 9,
    pay: 35,
    questions: [
      { kind: 'meaning', prompt: 'The word at the top of the board:', thai: 'เมนู' },
      { kind: 'meaning', prompt: 'The first dish on it:', thai: 'แกงแดง' },
    ],
  },
  {
    id: 'market-price',
    place: 'market',
    type: 'pay',
    title: 'Ask the price',
    intro: 'You spot a lovely woven bag at a craft stall.',
    requiresDay: 9,
    pay: 40,
    questions: [
      {
        kind: 'reply',
        prompt: 'Ask how much it is.',
        thai: 'เท่าไหร่ครับ / เท่าไหร่คะ',
        near: ['บาท', 'แพง', 'อันนี้', 'ขอ…หน่อย'],
      },
      { kind: 'number', prompt: 'She tells you the price in baht. How much?', from: ['ร้อย'] },
      { kind: 'reply', prompt: 'Hmm, that is a lot. Tell her it is expensive.', thai: 'แพง', near: ['ถูก', 'อร่อย', 'ดี'] },
    ],
  },
  {
    id: 'market-bill',
    place: 'market',
    type: 'pay',
    title: 'Pay for dinner',
    intro: 'You treat two new friends to dinner at the night market.',
    requiresDay: 14,
    pay: 60,
    questions: [
      { kind: 'number', prompt: 'The cook says the total. How many baht?', from: ['สองร้อยห้าสิบ'] },
      { kind: 'number', prompt: 'Then you buy water for everyone. How many baht?', from: ['ยี่สิบ', 'สิบเอ็ด'] },
    ],
  },
];

export const MESSAGES: Message[] = [
  {
    id: 'prologue',
    text: 'Wait. CHIANG MAI?! Pattaya is at the other end of the country! Okay, don’t panic. Talk to people, do small jobs, save baht, then take the train to Bangkok. Remember the word I taught you?',
    phrase: { thai: 'สวัสดีครับ', rom: 'sà-wàt-dii khráp', en: 'Hello' },
  },
  {
    id: 'first-chore',
    text: 'Your first job! See? People help when you try a little Thai.',
    phrase: { thai: 'ดี', rom: 'dii', en: 'good' },
  },
  {
    id: 'hundred',
    text: '100 baht already! Keep saving. The overnight train ticket is 900 baht.',
  },
  {
    id: 'explored',
    text: 'The airport, the old town and the market. You are a real traveller now. Keep exploring!',
    phrase: { thai: 'ไปดู', rom: 'bpai duu', en: 'go and have a look' },
  },
  {
    id: 'day-15',
    text: 'Day 15 done! You can ask where things are, order food and pay. You are ready for the big city.',
    phrase: { thai: 'ได้', rom: 'dâai', en: 'can; okay' },
  },
  {
    id: 'ticket',
    text: 'You got the overnight train ticket! Sleep on the train and wake up in Bangkok. See you soon!',
    phrase: { thai: 'ไปนอน', rom: 'bpai naawn', en: 'go to bed' },
  },
];

export const PROLOGUE_PANELS: ProloguePanel[] = [
  {
    scene: 'festival',
    text: 'New York, Chinese New Year. Red lanterns, drums, and a happy crowd on every corner.',
  },
  {
    scene: 'meet',
    text: 'You get lost in the crowd. A guy with a lantern laughs and shows you the way. His name is Nong LiMing, and he is from Thailand.',
  },
  {
    scene: 'words',
    text: 'Over street food, he teaches you your first two Thai words.',
    phrases: [
      { thai: 'สวัสดีครับ / สวัสดีค่ะ', rom: 'sà-wàt-dii khráp / sà-wàt-dii khâ', en: 'Hello (also goodbye)' },
      { thai: 'ขอบคุณครับ / ขอบคุณค่ะ', rom: 'khàawp-khun khráp / khàawp-khun khâ', en: 'Thank you' },
    ],
  },
  {
    scene: 'promise',
    text: 'You become good friends. He makes you promise: “Come to Thailand. My family has a restaurant in Pattaya. I will cook for you!”',
  },
  {
    scene: 'booking',
    text: 'Months later you book the cheapest flight to Thailand. You only read the ticket properly on the plane. It says Chiang Mai, at the other end of the country.',
  },
  {
    scene: 'landing',
    text: 'You land in Chiang Mai with no guide and no plan. Time to experience Thailand for real, one word at a time.',
  },
];
