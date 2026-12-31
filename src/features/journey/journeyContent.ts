import { COURSE_ITEMS } from '@/features/guidedStudy/courseItems';
import { shortMeaning } from '@/features/guidedStudy/courseMissions';
import { phraseItemId } from '@/features/guidedStudy/itemIds';
import { STREET_SIGNS, type SignTone, type StreetSign } from '@/features/street/streetContent';
import type { CityId, PlaceId } from './journeyTypes';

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

export type SignText = Pick<StreetSign, 'id' | 'thai' | 'rom' | 'en' | 'tone'>;

export interface SceneSign {
  sign: SignText;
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

export interface Ride {
  name: string;
  fare: number;
}

export interface Cost {
  label: string;
  baht: number;
}

export interface Gate {
  to: CityId;
  title: string;
  day: number;
  chores: number;
  costs: Cost[];
  buy: string;
  bought: string;
  board: string;
  storyTitle: string;
  story: ProloguePanel[];
}

export interface Finale {
  title: string;
  day: number;
  chores: number;
  go: string;
  again: string;
}

export interface City {
  id: CityId;
  name: string;
  how: string;
  ride?: Ride;
  gate?: Gate;
  finale?: Finale;
}

export type Milestone =
  | 'prologue'
  | 'first-chore'
  | 'hundred'
  | 'explored'
  | 'day-15'
  | 'ticket'
  | 'bangkok'
  | 'yaowarat'
  | 'day-30'
  | 'bangkok-ready'
  | 'bus-ticket'
  | 'pattaya'
  | 'hotel'
  | 'day-40'
  | 'pattaya-ready'
  | 'reunion';

export interface Message {
  id: Milestone;
  text: string;
  phrase?: { thai: string; rom: string; en: string };
}

export type PanelScene =
  | 'festival'
  | 'meet'
  | 'words'
  | 'promise'
  | 'booking'
  | 'landing'
  | 'train-board'
  | 'train-night'
  | 'train-dawn'
  | 'bus-board'
  | 'bus-road'
  | 'bus-arrive'
  | 'reunion-soi'
  | 'reunion-meet'
  | 'reunion-family'
  | 'reunion-table'
  | 'reunion-menu';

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
  ['สี่สิบบาท', 40],
]);

const SMALL_NUMBERS = ['หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า', 'สิบ'];
const DIRECTIONS = ['เลี้ยวซ้าย', 'เลี้ยวขวา', 'ตรงไป', 'จอดที่นี่', 'ที่นี่', 'ที่นั่น'];
const DIGITS = ['๑๐ บาท', '๒๐ บาท', '๕๐ บาท', '๙๙ บาท', '๓๔', 'ชั้น ๒', 'ซอย ๘'];
const COMPARING = ['ถูกกว่า', 'ดีกว่า', 'อร่อยที่สุด', 'เหมือนกัน'];
const DAY_NAMES = ['วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัส', 'วันศุกร์', 'วันเสาร์', 'วันอาทิตย์'];
const GOODBYES = ['แล้วเจอกัน', 'เดินทางปลอดภัย', 'ฝันดี', 'คิดถึง'];
const SIGNS = ['ห้ามสูบบุหรี่', 'อันตราย', 'ดึง', 'ผลัก', 'ลดราคา'];
const DISHES = ['ผัดไทย', 'ส้มตำ', 'ต้มยำกุ้ง', 'ข้าวมันไก่', 'แกงเขียวหวาน', 'น้ำเปล่า'];
const GREETINGS = ['สวัสดีครับ / สวัสดีค่ะ', 'ขอบคุณครับ / ขอบคุณค่ะ', 'ขอโทษครับ / ขอโทษค่ะ', 'ใช่', 'ไม่ใช่'];

function streetSign(id: string): StreetSign {
  const sign = STREET_SIGNS.find(entry => entry.id === id);
  if (!sign) throw new Error(`Unknown street sign ${id}`);
  return sign;
}

function courseSign(thai: string, tone: SignTone): SignText {
  const item = COURSE_ITEMS.get(phraseItemId(thai));
  if (item?.kind !== 'phrase') throw new Error(`Unknown course phrase ${thai}`);
  const { rom, en } = item.phrase;
  return { id: `course-${thai}`, thai, rom, en: shortMeaning(en).split(';')[0], tone };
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
  {
    id: 'station',
    name: 'The train station',
    blurb: 'A big old hall with a round roof. Trains from all over Thailand stop here.',
    signs: [
      { sign: streetSign('station'), x: 41, y: 12, w: 18 },
      { sign: streetSign('exit'), x: 8, y: 44, w: 14 },
      { sign: streetSign('toilet'), x: 78, y: 44, w: 14 },
    ],
  },
  {
    id: 'yaowarat',
    name: 'Yaowarat',
    blurb: 'Bangkok’s Chinatown. Red lanterns, gold shops and food stalls, just like the festival where you met Nong LiMing.',
    signs: [
      { sign: streetSign('shop'), x: 8, y: 40, w: 18 },
      { sign: streetSign('open'), x: 14, y: 66, w: 8 },
      { sign: streetSign('noodles'), x: 70, y: 54, w: 20 },
    ],
  },
  {
    id: 'street',
    name: 'The street',
    blurb: 'A busy Bangkok street. Every sign is real Thai. Tap one to read it.',
    signs: [],
  },
  {
    id: 'bus-stop',
    name: 'The bus stop',
    blurb: 'Pattaya at last. Warm sea air, palm trees and blue baht buses waiting by the road.',
    signs: [
      { sign: streetSign('exit'), x: 8, y: 34, w: 14 },
      { sign: courseSign('รอ', 'blue'), x: 44, y: 30, w: 10 },
      { sign: streetSign('coffee'), x: 78, y: 40, w: 14 },
    ],
  },
  {
    id: 'hotel',
    name: 'The hotel',
    blurb: 'A small hotel two streets from the beach. Cool tiles, a ceiling fan and a smiling clerk.',
    signs: [
      { sign: courseSign('โรงแรม', 'gold'), x: 38, y: 8, w: 24 },
      { sign: courseSign('เปิด ๒๔ ชั่วโมง', 'green'), x: 6, y: 50, w: 22 },
      { sign: streetSign('toilet'), x: 80, y: 46, w: 14 },
    ],
  },
  {
    id: 'beach-road',
    name: 'Beach Road',
    blurb: 'Palm trees on one side, the sea on the other, and shop signs everywhere you look.',
    signs: [
      { sign: courseSign('หาดทราย', 'ivory'), x: 70, y: 18, w: 20 },
      { sign: courseSign('ซอย ๘', 'blue'), x: 4, y: 30, w: 12 },
      { sign: courseSign('ลดราคา', 'red'), x: 22, y: 42, w: 16 },
      { sign: courseSign('ห้ามสูบบุหรี่', 'chalk'), x: 44, y: 46, w: 22 },
    ],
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

export const TRAIN_PANELS: ProloguePanel[] = [
  {
    scene: 'train-board',
    text: 'The overnight train waits at Chiang Mai station. You find your bed by the window, and the train pulls out as the sun goes down.',
  },
  {
    scene: 'train-night',
    text: 'Night falls. The carriage rocks gently past dark fields and small towns. You fall asleep to the sound of the rails.',
  },
  {
    scene: 'train-dawn',
    text: 'Morning. Out of the window: busy roads, tall towers and a wide river. You have arrived in Bangkok.',
    phrases: [{ thai: 'กรุงเทพ', rom: 'grung-thêep', en: 'Bangkok' }],
  },
];
export const BUS_PANELS: ProloguePanel[] = [
  {
    scene: 'bus-board',
    text: 'The bus to Pattaya leaves from a busy Bangkok bus station. You take a seat by the window with the gift on your lap.',
  },
  {
    scene: 'bus-road',
    text: 'The city falls away. Green fields, then palm trees. The woman next to you shares her mango.',
  },
  {
    scene: 'bus-arrive',
    text: 'Two hours later you can smell the sea. The bus stops, and the driver calls out. You are in Pattaya!',
    phrases: [{ thai: 'ถึงแล้ว', rom: 'thěung láaeo', en: 'We have arrived' }],
  },
];

export const REUNION_PANELS: ProloguePanel[] = [
  {
    scene: 'reunion-soi',
    text: 'You walk down a small soi with the gift in your hands. At the end is a little restaurant with red lanterns by the door.',
  },
  {
    scene: 'reunion-meet',
    text: 'Nong LiMing runs out in his cook’s apron. “You came! All the way from Chiang Mai!” He gives you a big hug.',
    phrases: [{ thai: 'สวัสดีครับ', rom: 'sà-wàt-dii khráp', en: 'Hello' }],
  },
  {
    scene: 'reunion-family',
    text: 'His whole family comes out to meet you. You give them the gift from Bangkok. His grandmother smiles at your Thai.',
    phrases: [{ thai: 'เก่งมาก', rom: 'gèng mâak', en: 'Very good! (You’re skilled)' }],
  },
  {
    scene: 'reunion-table',
    text: 'He cooks for you, just like he promised in New York. The table fills up with dishes, and everyone eats together.',
  },
  {
    scene: 'reunion-menu',
    text: 'Then he hands you the menu and grins. “Your turn. Read it to me!”',
  },
];

export const REUNION_MENU = ['ผัดไทย', 'ส้มตำ', 'ต้มยำกุ้ง', 'ข้าวมันไก่', 'แกงเขียวหวาน', 'ข้าวผัดกุ้ง ๖๐ บาท', 'น้ำเปล่า'];

export const THANK_YOU = {
  text: 'You came for Thai culture, and you found it one word at a time. My family says you are welcome here any time.',
  phrase: {
    thai: 'ขอบคุณมากครับ แล้วเจอกัน',
    rom: 'khàawp-khun mâak khráp, láaeo jooe gan',
    en: 'Thank you very much. See you.',
  },
};

export const CITIES: City[] = [
  {
    id: 'chiang-mai',
    name: 'Chiang Mai',
    how: 'Where you landed',
    ride: { name: 'songthaew', fare: 20 },
    gate: {
      to: 'bangkok',
      title: 'Ticket to Bangkok',
      day: 15,
      chores: 6,
      costs: [{ label: 'Overnight train ticket', baht: 900 }],
      buy: 'Buy the overnight train ticket',
      bought: 'You have your overnight train ticket!',
      board: 'Board the overnight train',
      storyTitle: 'The overnight train',
      story: TRAIN_PANELS,
    },
  },
  {
    id: 'bangkok',
    name: 'Bangkok',
    how: 'Overnight train',
    ride: { name: 'tuk-tuk', fare: 40 },
    gate: {
      to: 'pattaya',
      title: 'Ticket to Pattaya',
      day: 35,
      chores: 6,
      costs: [
        { label: 'Bus ticket to Pattaya', baht: 300 },
        { label: 'A gift for Nong LiMing’s family', baht: 900 },
      ],
      buy: 'Buy the bus ticket and the gift',
      bought: 'You have your bus ticket and a gift for Nong LiMing’s family!',
      board: 'Get on the bus to Pattaya',
      storyTitle: 'The bus to Pattaya',
      story: BUS_PANELS,
    },
  },
  {
    id: 'pattaya',
    name: 'Pattaya',
    how: 'Bus',
    ride: { name: 'baht bus', fare: 20 },
    finale: {
      title: 'The reunion',
      day: 45,
      chores: 5,
      go: 'Go to the family restaurant',
      again: 'Visit the restaurant again',
    },
  },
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
  },  {
    id: 'station-time',
    place: 'station',
    type: 'read',
    title: 'Read the train times',
    intro: 'A big board shows when the trains leave. You want to know the times.',
    requiresDay: 17,
    pay: 40,
    questions: [
      {
        kind: 'reply',
        prompt: 'Ask a guard: what time?',
        thai: 'กี่โมง',
        near: ['ที่ไหน', 'เท่าไหร่ครับ / เท่าไหร่คะ', 'อะไร'],
      },
      {
        kind: 'meaning',
        prompt: 'He points at the next train on the board and says:',
        thai: 'บ่ายสอง',
        near: ['สิบโมง', 'หกโมงเย็น', 'เที่ยง'],
      },
      {
        kind: 'meaning',
        prompt: 'The ticket window closes at:',
        thai: 'เที่ยง',
        near: ['สิบโมง', 'หกโมงเย็น', 'บ่ายสอง'],
      },
    ],
  },
  {
    id: 'station-snack',
    place: 'station',
    type: 'pay',
    title: 'Buy breakfast',
    intro: 'You are hungry after the night train. A stall by the platform is cooking.',
    requiresDay: 19,
    pay: 45,
    questions: [
      { kind: 'meaning', prompt: 'The board over the stall says:', thai: 'ข้าวผัด', near: ['กาแฟ', 'บ้าน', 'ห้อง'] },
      {
        kind: 'reply',
        prompt: 'You take a bite. The cook asks if you like it. Say: I like it.',
        thai: 'ชอบ',
        near: ['ไม่ชอบ', 'ต้อง', 'ไม่เข้าใจ'],
      },
      { kind: 'number', prompt: 'He tells you the price. How many baht?', from: ['สี่สิบบาท'] },
    ],
  },
  {
    id: 'station-lost',
    place: 'station',
    type: 'talk',
    title: 'Find your lost bag',
    intro: 'You put your bag down to tie your shoe. Now it is gone!',
    requiresDay: 22,
    pay: 55,
    questions: [
      {
        kind: 'reply',
        prompt: 'Tell a guard: my bag is lost.',
        thai: 'กระเป๋าหาย',
        near: ['ช่วยเรียกรถพยาบาลหน่อย', 'ตำรวจ', 'รถ'],
      },
      {
        kind: 'reply',
        prompt: 'He asks who you want to call. Ask for the police.',
        thai: 'ตำรวจ',
        near: ['โรงพยาบาล', 'ร้านขายยา', 'รถ'],
      },
      {
        kind: 'reply',
        prompt: 'A woman runs over with your bag. Thank her.',
        thai: 'ขอบคุณครับ / ขอบคุณค่ะ',
        near: GREETINGS,
      },
    ],
  },
  {
    id: 'station-ticket',
    place: 'station',
    type: 'read',
    title: 'Ask about tickets',
    intro: 'You want to know how to get to Pattaya later. You find a window with a sign.',
    requiresDay: 31,
    pay: 70,
    questions: [
      { kind: 'meaning', prompt: 'The sign over the window says:', thai: 'ตั๋ว', near: ['กระเป๋า', 'โจ๊ก', 'เดี๋ยว'] },
      {
        kind: 'reply',
        prompt: 'The clerk asks your plan. Start with “I will go to …”.',
        thai: 'จะไป…',
        near: ['กินแล้ว', 'ยัง', 'ไม่เคย'],
      },
      { kind: 'meaning', prompt: 'She picks up the phone and says:', thai: 'เดี๋ยวก่อน', near: ['ซื้อตั๋ว', 'กินแล้ว', 'ยัง'] },
    ],
  },
  {
    id: 'yaowarat-hello',
    place: 'yaowarat',
    type: 'talk',
    title: 'Chat under the lanterns',
    intro: 'A shop owner under the red lanterns smiles and starts to chat.',
    requiresDay: 23,
    pay: 50,
    questions: [
      {
        kind: 'reply',
        prompt: 'She asks you something. Pick your answer.',
        cue: 'คุณมาจากไหน',
        thai: 'ผมมาจาก… / ฉันมาจาก…',
        near: ['มาเที่ยว', 'ทำงานอะไร', 'อายุเท่าไหร่'],
      },
      {
        kind: 'reply',
        prompt: 'She asks why you are in Bangkok. Say you are here on holiday.',
        thai: 'มาเที่ยว',
        near: ['ทำงานอะไร', 'อายุเท่าไหร่', 'ถึงแล้ว'],
      },
    ],
  },
  {
    id: 'yaowarat-dinner',
    place: 'yaowarat',
    type: 'talk',
    title: 'Order street food',
    intro: 'The food stalls of Yaowarat are busy. You find a seat at a small table.',
    requiresDay: 24,
    pay: 70,
    questions: [
      { kind: 'reply', prompt: 'Ask for no chili.', thai: 'ไม่ใส่พริก', near: ['อิ่มแล้ว', 'เช็กบิลด้วย', 'กลับบ้าน', 'อีกครั้ง'] },
      { kind: 'reply', prompt: 'That was a lot of food. Tell the cook you are full.', thai: 'อิ่มแล้ว', near: ['เช็กบิลด้วย', 'อีกครั้ง', 'กลับบ้าน'] },
      { kind: 'reply', prompt: 'Ask for the bill.', thai: 'เช็กบิลด้วย', near: ['อิ่มแล้ว', 'อีกครั้ง', 'กลับบ้าน'] },
    ],
  },
  {
    id: 'yaowarat-shirt',
    place: 'yaowarat',
    type: 'pay',
    title: 'Shop for a shirt',
    intro: 'A stall sells red shirts with gold dragons, like the ones at the New York festival.',
    requiresDay: 26,
    pay: 65,
    questions: [
      { kind: 'reply', prompt: 'You like one. Ask: can I try it on?', thai: 'ลองได้ไหม', near: ['มี…ไหม', 'สีอื่น', 'ใหญ่'] },
      { kind: 'reply', prompt: 'It is too small. Ask for a big one.', thai: 'ใหญ่', near: ['เล็ก', 'สวย', 'สีอื่น'] },
      {
        kind: 'reply',
        prompt: 'It fits! Ask her to lower the price a little.',
        thai: 'ลดหน่อยได้ไหม',
        near: ['ลองได้ไหม', 'มี…ไหม', 'สีอื่น'],
      },
    ],
  },
  {
    id: 'yaowarat-family',
    place: 'yaowarat',
    type: 'talk',
    title: 'Join a family dinner',
    intro: 'A big family at the next table waves you over to eat with them.',
    requiresDay: 34,
    pay: 85,
    questions: [
      { kind: 'meaning', prompt: 'The grandmother points to a chair and says:', thai: 'เชิญ', near: ['โชคดี', 'เก่งมาก', 'ใจดีมาก'] },
      {
        kind: 'reply',
        prompt: 'They share all their food with you. Tell them they are very kind.',
        thai: 'ใจดีมาก',
        near: ['เก่งมาก', 'โชคดี', 'เชิญ'],
      },
      {
        kind: 'meaning',
        prompt: 'You say a few words in Thai. The children clap and say:',
        thai: 'เก่งมาก',
        near: ['ใจดีมาก', 'โชคดี', 'เชิญ'],
      },
    ],
  },
  {
    id: 'street-pharmacy',
    place: 'street',
    type: 'talk',
    title: 'Get help at the pharmacy',
    intro: 'The heat gives you a headache. You need medicine.',
    requiresDay: 21,
    pay: 55,
    questions: [
      {
        kind: 'meaning',
        prompt: 'You look for the right shop. This sign says:',
        thai: 'ร้านขายยา',
        near: ['ร้านกาแฟ', 'ร้านนี้', 'โรงพยาบาล'],
      },
      { kind: 'reply', prompt: 'Tell the pharmacist you have a headache.', thai: 'ปวดหัว', near: ['พอแล้ว', 'ช้าๆ', 'ไม่รู้'] },
      { kind: 'meaning', prompt: 'She gives you tablets and says to drink lots of:', thai: 'น้ำ', near: ['ห้อง', 'บ้าน', 'ร้าน'] },
    ],
  },
  {
    id: 'street-way',
    place: 'street',
    type: 'directions',
    title: 'Walk to the sky-train',
    intro: 'You want to ride the sky-train. A fruit seller knows the way.',
    requiresDay: 27,
    pay: 60,
    questions: [
      { kind: 'reply', prompt: 'Ask her: is it far?', thai: 'ไกลไหม', near: ['เดินไปได้ไหม', 'ใกล้', 'ที่ไหน'] },
      { kind: 'reply', prompt: 'It is not far. Ask: can I walk there?', thai: 'เดินไปได้ไหม', near: ['ไกลไหม', 'รถไฟฟ้า', 'ตรงไป'] },
      { kind: 'meaning', prompt: 'She points to the corner and says:', thai: 'เลี้ยวซ้าย', near: ['เลี้ยวขวา', 'ตรงไป', 'จอดที่นี่'] },
    ],
  },
  {
    id: 'street-weather',
    place: 'street',
    type: 'talk',
    title: 'Talk about the weather',
    intro: 'A man in the shade fans himself and smiles at you.',
    requiresDay: 28,
    pay: 50,
    questions: [
      { kind: 'meaning', prompt: 'He says:', thai: 'ร้อนมาก', near: ['หนาว', 'ฝนตก', 'เหนื่อย'] },
      { kind: 'reply', prompt: 'You walked all day. Tell him you are tired.', thai: 'เหนื่อย', near: ['ร้อน', 'หนาว', 'สนุก'] },
      { kind: 'reply', prompt: 'Tell him Bangkok is fun.', thai: 'สนุก', near: ['เหนื่อย', 'หนาว', 'ฝนตก'] },
    ],
  },
  {
    id: 'street-coffee',
    place: 'street',
    type: 'pay',
    title: 'Buy drinks for new friends',
    intro: 'You meet three travellers at the coffee cart. It is your turn to buy.',
    requiresDay: 32,
    pay: 75,
    questions: [
      { kind: 'reply', prompt: 'Two of them want coffee. Order two coffees.', thai: 'กาแฟสองแก้ว', near: ['น้ำสองขวด', 'ข้าวผัดหนึ่งจาน', 'สองอัน'] },
      { kind: 'reply', prompt: 'The others want water. Order two bottles of water.', thai: 'น้ำสองขวด', near: ['กาแฟสองแก้ว', 'ข้าวผัดหนึ่งจาน', 'สามคน'] },
      { kind: 'number', prompt: 'The seller adds it up. How many baht?', from: ['ร้อย'] },
    ],
  },
  {
    id: 'arrival-fare',
    place: 'bus-stop',
    type: 'pay',
    title: 'Ride a baht bus',
    intro: 'Pattaya’s blue pickup trucks are called baht buses. You climb into one by the bus stop.',
    requiresDay: 36,
    pay: 60,
    questions: [
      { kind: 'meaning', prompt: 'A sticker on the back shows the fare. It says:', thai: '๒๐ บาท', near: DIGITS },
      { kind: 'meaning', prompt: 'You check your hotel booking. Your room is on:', thai: 'ชั้น ๒', near: DIGITS },
    ],
  },
  {
    id: 'arrival-meet',
    place: 'bus-stop',
    type: 'talk',
    title: 'Pick a day to meet',
    intro: 'You text Nong LiMing from the bus stop. The restaurant is very busy this week.',
    requiresDay: 37,
    pay: 70,
    questions: [
      { kind: 'reply', prompt: 'He wants to plan a day. Ask him: which day?', thai: 'วันไหน', near: [...DAY_NAMES, 'อาทิตย์หน้า'] },
      { kind: 'meaning', prompt: 'He writes back one word:', thai: 'วันเสาร์', near: DAY_NAMES },
      {
        kind: 'reply',
        prompt: 'You want more time to explore first. Say: next week.',
        thai: 'อาทิตย์หน้า',
        near: [...DAY_NAMES, 'วันไหน'],
      },
    ],
  },
  {
    id: 'arrival-goodbye',
    place: 'bus-stop',
    type: 'talk',
    title: 'Say goodbye to bus friends',
    intro: 'Two travellers you met on the bus are leaving for the airport.',
    requiresDay: 42,
    pay: 85,
    questions: [
      { kind: 'reply', prompt: 'Wish them a safe trip.', thai: 'เดินทางปลอดภัย', near: GOODBYES },
      { kind: 'meaning', prompt: 'One of them hugs you and says:', thai: 'คิดถึง', near: GOODBYES },
      { kind: 'reply', prompt: 'Wave and say: see you later.', thai: 'แล้วเจอกัน', near: GOODBYES },
    ],
  },
  {
    id: 'hotel-checkin',
    place: 'hotel',
    type: 'talk',
    title: 'Check in',
    intro: 'You walk up to the front desk with your bag and the gift.',
    requiresDay: 38,
    pay: 80,
    questions: [
      { kind: 'reply', prompt: 'Ask if they have a room free.', thai: 'มีห้องว่างไหม', near: ['กี่คืน', 'สองคืน', 'รหัสไวไฟ'] },
      { kind: 'meaning', prompt: 'The clerk asks:', thai: 'กี่คืน', near: ['สองคืน', 'รหัสไวไฟ', 'กี่โมง'] },
      { kind: 'reply', prompt: 'Tell her: two nights.', thai: 'สองคืน', near: ['กี่คืน', 'รหัสไวไฟ', 'มีห้องว่างไหม'] },
      { kind: 'reply', prompt: 'She gives you a key. Ask for the WiFi password.', thai: 'รหัสไวไฟ', near: ['กี่คืน', 'สองคืน', 'มีห้องว่างไหม'] },
    ],
  },
  {
    id: 'hotel-text',
    place: 'hotel',
    type: 'read',
    title: 'Read your messages',
    intro: 'Your phone buzzes. Nong LiMing is texting you between cooking.',
    requiresDay: 44,
    pay: 95,
    questions: [
      {
        kind: 'meaning',
        prompt: 'He went to buy fish for the restaurant. His first text says:',
        thai: 'ถึงแล้วครับ',
        near: ['พรุ่งนี้ เจอกัน ๑๐ โมง', 'รอที่ไหนคะ'],
      },
      {
        kind: 'meaning',
        prompt: 'Then he wants to show you the market. He writes:',
        thai: 'พรุ่งนี้ เจอกัน ๑๐ โมง',
        near: ['ถึงแล้วครับ', 'รอที่ไหนคะ'],
      },
    ],
  },
  {
    id: 'beach-compare',
    place: 'beach-road',
    type: 'pay',
    title: 'Pick the better mat',
    intro: 'You want a beach mat. Two stalls sell mats side by side.',
    requiresDay: 39,
    pay: 80,
    questions: [
      { kind: 'meaning', prompt: 'The first seller says her mat is:', thai: 'ดีกว่า', near: COMPARING },
      { kind: 'reply', prompt: 'The second mat looks just as good. Ask for the cheaper one.', thai: 'ถูกกว่า', near: COMPARING },
      { kind: 'meaning', prompt: 'Your friend buys a mat from the same stall. She says:', thai: 'เหมือนกัน', near: COMPARING },
    ],
  },
  {
    id: 'beach-photo',
    place: 'beach-road',
    type: 'talk',
    title: 'Take a photo for a family',
    intro: 'A family on the beach holds out a phone to you.',
    requiresDay: 41,
    pay: 85,
    questions: [
      {
        kind: 'meaning',
        prompt: 'The mother asks:',
        thai: 'ช่วยถ่ายรูปให้หน่อย',
        near: ['ขอถ่ายรูปได้ไหม', 'ขอเบอร์โทรหน่อย', 'มีไลน์ไหม'],
      },
      {
        kind: 'reply',
        prompt: 'Their son built a great sand castle. Ask: may I take a photo?',
        thai: 'ขอถ่ายรูปได้ไหม',
        near: ['ช่วยถ่ายรูปให้หน่อย', 'ขอเบอร์โทรหน่อย', 'มีไลน์ไหม'],
      },
      {
        kind: 'reply',
        prompt: 'They want to send you the photos. Ask for their phone number.',
        thai: 'ขอเบอร์โทรหน่อย',
        near: ['ขอถ่ายรูปได้ไหม', 'ช่วยถ่ายรูปให้หน่อย', 'มีไลน์ไหม'],
      },
    ],
  },
  {
    id: 'beach-signs',
    place: 'beach-road',
    type: 'read',
    title: 'Read the signs',
    intro: 'Beach Road is full of signs. Time to see how many you can read.',
    requiresDay: 43,
    pay: 90,
    questions: [
      {
        kind: 'reply',
        prompt: 'You don’t know one sign. Ask a shop owner what it says.',
        thai: 'ป้ายนี้เขียนว่าอะไร',
        near: ['แนะนำอะไรดี', 'วันไหน'],
      },
      { kind: 'meaning', prompt: 'She reads it for you. The sign by the bar says:', thai: 'ห้ามสูบบุหรี่', near: SIGNS },
      { kind: 'meaning', prompt: 'A shop window has a big red sign:', thai: 'ลดราคา', near: SIGNS },
    ],
  },
  {
    id: 'beach-menu',
    place: 'beach-road',
    type: 'read',
    title: 'Order from a beach menu',
    intro: 'You sit down at a seafood stall with a long menu on the wall.',
    requiresDay: 44,
    pay: 100,
    questions: [
      {
        kind: 'reply',
        prompt: 'You can’t choose. Ask the cook what he recommends.',
        thai: 'แนะนำอะไรดี',
        near: ['เอาเหมือนกัน', 'อ่านว่าอะไร', 'ป้ายนี้เขียนว่าอะไร'],
      },
      { kind: 'meaning', prompt: 'He points to a dish on the menu:', thai: 'ต้มยำกุ้ง', near: DISHES },
      {
        kind: 'reply',
        prompt: 'Your friend orders the same dish. Say: I’ll have the same.',
        thai: 'เอาเหมือนกัน',
        near: ['แนะนำอะไรดี', 'อ่านว่าอะไร', 'ถูกกว่า'],
      },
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
  },  {
    id: 'bangkok',
    text: 'You made it to Bangkok! It is big and loud, but you know how to do this now. Find work, save baht, and keep learning.',
    phrase: { thai: 'ถึงแล้ว', rom: 'thěung láaeo', en: 'We have arrived' },
  },
  {
    id: 'yaowarat',
    text: 'Yaowarat! The red lanterns remind me of the night we met in New York. I am happy you came all this way, my friend.',
    phrase: { thai: 'เพื่อน', rom: 'phêuan', en: 'friend' },
  },
  {
    id: 'day-30',
    text: 'Thirty days of Thai! You can talk about time, food, feeling ill and the weather. I am proud of you.',
    phrase: { thai: 'ดีมาก', rom: 'dii mâak', en: 'very good' },
  },
  {
    id: 'bangkok-ready',
    text: 'You are ready to leave Bangkok. Buy the bus ticket to Pattaya. And please don’t bring anything too big for my family!',
    phrase: { thai: 'ซื้อตั๋ว', rom: 'séuu dtǔa', en: 'buy a ticket' },
  },
  {
    id: 'bus-ticket',
    text: 'Bus ticket and a gift! My family can’t wait to meet you. See you in Pattaya soon.',
    phrase: { thai: 'ขอบคุณครับ', rom: 'khàawp-khun khráp', en: 'Thank you' },
  },
  {
    id: 'pattaya',
    text: 'You are in Pattaya! I can’t believe it. You crossed the whole country on your own. Find a room, look around, and tell me when you are ready to meet.',
    phrase: { thai: 'เก่งมาก', rom: 'gèng mâak', en: 'Very good! (You’re skilled)' },
  },
  {
    id: 'hotel',
    text: 'You found a hotel. Ask for a free room like this. And get the WiFi password so we can keep chatting!',
    phrase: { thai: 'มีห้องว่างไหม', rom: 'mii hâwng wâang mǎi', en: 'Do you have a room free?' },
  },
  {
    id: 'day-40',
    text: 'Forty days of Thai! You can name the days, read Thai numbers and compare prices. Let’s go to the beach on a Saturday.',
    phrase: { thai: 'วันเสาร์จะไปหาดทราย', rom: 'wan sǎo jà bpai hàat saai', en: 'On Saturday I’ll go to the beach' },
  },
  {
    id: 'pattaya-ready',
    text: 'You did it all. Come to the restaurant. My whole family is waiting for you!',
    phrase: { thai: 'แล้วเจอกัน', rom: 'láaeo jooe gan', en: 'See you later' },
  },
  {
    id: 'reunion',
    text: 'Thank you for coming all this way, my friend. You wanted to experience Thailand, and you did it one word at a time. Come back any time.',
    phrase: { thai: 'คิดถึง', rom: 'khít-thěung', en: 'I miss you' },
  },
];
