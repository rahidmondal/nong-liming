import type { CardStatus } from '@/types/flashcard';

export interface Phrase {
  thai: string;
  rom: string;
  en: string;
}

export interface CourseSymbol {
  thai: string;
  name: string;
  sound: string;
  class: string | null;
  tip: string;
}

export interface CourseNotesContent {
  day: number;
  symbols: CourseSymbol[];
  rules: string[];
  speak: Phrase[];
  read: Phrase[];
  drill: string[];
  romanizationKey: { symbol: string; soundsLike: string }[];
}

export interface PassMark {
  skill: string;
  needed: number;
  total: number;
}

export interface Exercise {
  id: string;
  kind: 'choice' | 'order' | 'recall';
  prompt: string;
  cue?: string;
  audio?: string;
  listening?: { text: string; romanization: string };
  fromDay?: number;
  reveal?: { thai?: string; romanization?: string; meaning: string };
  options: { id: string; label: string }[];
  answer: string[];
  hint: string;
  explanation: string;
  skill: string;
  items?: string[];
}

export interface Mission {
  id: string;
  title: string;
  subtitle: string;
  track: 'script' | 'conversation' | 'tones';
  emoji: string;
  minutes: number;
  outcome: string;
  introduction: string;
  notes: { thai: string; meaning: string; detail?: string }[];
  exercises: Exercise[];
  referencePath?: string;
  course?: CourseNotesContent;
  passMarks?: PassMark[];
}

export interface MissionAttempt {
  exerciseId: string;
  selected: string[];
  correct: boolean;
  usedHint: boolean;
  skill: string;
}

export interface MissionRun {
  index: number;
  started: boolean;
  completed: boolean;
  hintUsed: boolean;
  feedback: MissionAttempt | null;
  attempts: MissionAttempt[];
}

export interface MissionProgress {
  id: string;
  missionId: string;
  run: MissionRun;
  updatedAt: number;
  completedRuns: number;
  bestIndependent: number;
  lastCompletedAt?: number;
  firstCompletedAt?: number;
  lastIndependent?: number;
  studyDays?: string[];
}

export const ITEM_KINDS = ['consonant', 'vowel', 'tone', 'digit', 'sign', 'phrase', 'rule'] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];
export const ITEM_GRADES = ['again', 'hard', 'good'] as const;
export type ItemGrade = (typeof ITEM_GRADES)[number];

export interface ItemMemory {
  id: string;
  kind: ItemKind;
  introducedDay: number;
  status: CardStatus;
  easeFactor: number;
  interval: number;
  repetitions: number;
  lapses: number;
  learningStep: number;
  due: number;
  lastSeen?: number;
  lastResult?: ItemGrade;
}
