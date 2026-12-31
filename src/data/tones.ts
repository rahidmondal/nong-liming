import type { ThaiTone } from '@/types/alphabet';

export const tones: ThaiTone[] = [
  {
    id: 'saman',
    thaiChar: '',
    thaiName: 'สามัญ — sǎa-man (Common)',
    english: 'No tone mark',
    effect: 'An unmarked syllable is not always mid tone. Its tone depends on the initial consonant class, live/dead syllable type, and sometimes vowel length. The contour below shows the mid tone as one example.',
    diagram: 'mid',
  },
  {
    id: 'mai-ek',
    thaiChar: '่',
    thaiName: 'ไม้เอก — máai èek (First mark)',
    english: 'Máai èek — first tone mark',
    effect: 'Produces a low tone with mid- or high-class initials, and a falling tone with low-class initials. The contour below shows the low-tone case.',
    diagram: 'low',
  },
  {
    id: 'mai-tho',
    thaiChar: '้',
    thaiName: 'ไม้โท — máai thoo (Second mark)',
    english: 'Máai thoo — second tone mark',
    effect: 'Produces a falling tone with mid- or high-class initials, and a high tone with low-class initials. The contour below shows the falling-tone case.',
    diagram: 'falling',
  },
  {
    id: 'mai-tri',
    thaiChar: '๊',
    thaiName: 'ไม้ตรี — máai dtrii (Third mark)',
    english: 'Máai dtrii — third tone mark',
    effect: 'Produces a high tone (used only with mid-class consonants)',
    diagram: 'high',
  },
  {
    id: 'mai-chattawa',
    thaiChar: '๋',
    thaiName: 'ไม้จัตวา — máai jàt-dtà-waa (Fourth mark)',
    english: 'Máai jàt-dtà-waa — fourth tone mark',
    effect: 'Produces a rising tone (used only with mid-class consonants)',
    diagram: 'rising',
  },
];
