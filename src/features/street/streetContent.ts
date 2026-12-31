export type SignTone = 'gold' | 'jade' | 'plum' | 'ivory' | 'red' | 'green' | 'blue' | 'chalk';

export interface StreetSign {
  id: string;
  thai: string;
  rom: string;
  en: string;
  place: string;
  box: { x: number; y: number; w: number };
  size: 'sm' | 'md' | 'lg';
  tone: SignTone;
}

export interface PostcardWord {
  thai: string;
  rom: string;
  en: string;
}

export interface Errand {
  id: string;
  prompt: string;
  signId: string;
}

export const SCENE = { width: 1400, height: 460 };

export const STREET_SIGNS: StreetSign[] = [
  {
    id: 'temple',
    thai: 'วัด',
    rom: 'wát',
    en: 'temple',
    place: 'the temple gate',
    box: { x: 40, y: 182, w: 96 },
    size: 'lg',
    tone: 'gold',
  },
  {
    id: 'market',
    thai: 'ตลาด',
    rom: 'dtà-làat',
    en: 'market',
    place: 'the market',
    box: { x: 210, y: 166, w: 128 },
    size: 'lg',
    tone: 'red',
  },
  {
    id: 'noodles',
    thai: 'ก๋วยเตี๋ยว',
    rom: 'gǔai-dtǐao',
    en: 'noodle soup',
    place: 'the noodle stall',
    box: { x: 392, y: 296, w: 136 },
    size: 'md',
    tone: 'ivory',
  },
  {
    id: 'price',
    thai: 'ราคา ๕๐ บาท',
    rom: 'raa-khaa hâa-sìp bàat',
    en: 'price: 50 baht',
    place: 'the price board',
    box: { x: 532, y: 262, w: 104 },
    size: 'sm',
    tone: 'chalk',
  },
  {
    id: 'pharmacy',
    thai: 'ร้านขายยา',
    rom: 'ráan khǎai yaa',
    en: 'pharmacy',
    place: 'the pharmacy',
    box: { x: 648, y: 236, w: 156 },
    size: 'md',
    tone: 'green',
  },
  {
    id: 'shop',
    thai: 'ร้านค้า',
    rom: 'ráan kháa',
    en: 'shop',
    place: 'the corner shop',
    box: { x: 846, y: 236, w: 138 },
    size: 'md',
    tone: 'plum',
  },
  {
    id: 'open',
    thai: 'เปิด',
    rom: 'bpòoet',
    en: 'open',
    place: 'the corner shop door',
    box: { x: 930, y: 304, w: 50 },
    size: 'sm',
    tone: 'green',
  },
  {
    id: 'coffee',
    thai: 'กาแฟ',
    rom: 'gaa-faae',
    en: 'coffee',
    place: 'the coffee cart',
    box: { x: 1030, y: 268, w: 92 },
    size: 'md',
    tone: 'ivory',
  },
  {
    id: 'post',
    thai: 'ไปรษณีย์',
    rom: 'bprai-sà-nii',
    en: 'post office',
    place: 'the post kiosk',
    box: { x: 1134, y: 226, w: 96 },
    size: 'sm',
    tone: 'red',
  },
  {
    id: 'closed',
    thai: 'ปิด',
    rom: 'bpìt',
    en: 'closed',
    place: 'the post kiosk window',
    box: { x: 1150, y: 296, w: 44 },
    size: 'sm',
    tone: 'red',
  },
  {
    id: 'station',
    thai: 'สถานี',
    rom: 'sà-thǎa-nii',
    en: 'station',
    place: 'the sky-train station',
    box: { x: 1252, y: 62, w: 116 },
    size: 'md',
    tone: 'blue',
  },
  {
    id: 'toilet',
    thai: 'ห้องน้ำ',
    rom: 'hâwng-náam',
    en: 'toilet',
    place: 'the station pillar',
    box: { x: 1250, y: 200, w: 92 },
    size: 'sm',
    tone: 'blue',
  },
  {
    id: 'exit',
    thai: 'ทางออก',
    rom: 'thaang àawk',
    en: 'exit',
    place: 'the station stairs',
    box: { x: 1290, y: 300, w: 96 },
    size: 'sm',
    tone: 'green',
  },
];

export const POSTCARD = {
  lines: [
    [{ thai: 'สวัสดี', rom: 'sà-wàt-dii', en: 'hello' }],
    [
      { thai: 'ก๋วยเตี๋ยว', rom: 'gǔai-dtǐao', en: 'noodle soup' },
      { thai: 'อร่อย', rom: 'à-ràwi', en: 'tasty' },
      { thai: 'มาก', rom: 'mâak', en: 'very' },
    ],
    [{ thai: 'ขอบคุณ', rom: 'khàawp-khun', en: 'thank you' }],
    [
      { thai: 'พรุ่งนี้', rom: 'phrûng-níi', en: 'tomorrow' },
      { thai: 'เจอกัน', rom: 'jooe gan', en: 'see you' },
      { thai: 'ที่', rom: 'thîi', en: 'at' },
      { thai: 'ตลาด', rom: 'dtà-làat', en: 'market' },
    ],
    [
      { thai: 'จาก', rom: 'jàak', en: 'from' },
      { thai: 'เพื่อน', rom: 'phêuan', en: 'your friend' },
    ],
  ] satisfies PostcardWord[][],
  translation: 'Hello! The noodle soup is very tasty. Thank you. See you at the market tomorrow. From your friend',
};

export const ERRANDS: Errand[] = [
  { id: 'coffee', prompt: 'Find where to buy coffee', signId: 'coffee' },
  { id: 'exit', prompt: 'Find the way out of the station', signId: 'exit' },
  { id: 'medicine', prompt: 'Which shop sells medicine?', signId: 'pharmacy' },
];

export const PREVIEW_SIGN = 'ตลาด';
