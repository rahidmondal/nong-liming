import { describe, expect, it } from 'vitest';
import { consonants } from '@/data/consonants';
import { vowels } from '@/data/vowels';
import { MISSIONS } from '../missionData';
import { buildCoursePlan } from '../coursePlan';

describe('authored Thai course', () => {
  it.each([
    [30, 30],
    [45, 45],
    [60, 45],
  ] as const)('a saved %i-day pace gives %i ordered days ending in a checkpoint', (duration, length) => {
    const plan = buildCoursePlan(duration);
    expect(plan.map(day => day.day)).toEqual(Array.from({ length }, (_, i) => i + 1));
    expect(new Set(plan.map(day => day.id)).size).toBe(length);
    expect(plan.at(-1)?.kind).toBe('checkpoint');
  });

  it('teaches every consonant and all 32 vowel representations explicitly', () => {
    expect(MISSIONS).toHaveLength(30);
    const notes = MISSIONS.flatMap(mission => mission.notes);
    for (const consonant of consonants)
      expect(
        notes.some(note => note.thai === consonant.thaiChar),
        consonant.thaiChar,
      ).toBe(true);
    for (const vowel of vowels)
      expect(
        notes.some(note => note.thai === vowel.thaiChar),
        vowel.thaiChar,
      ).toBe(true);
    for (const rare of ['ฃ', 'ฅ', 'ฤๅ', 'ฦ', 'ฦๅ']) {
      expect(
        notes.some(note => note.thai === rare && /rare|obsolete/i.test(`${note.meaning} ${note.detail ?? ''}`)),
      ).toBe(true);
    }
  });

  it('has taught, answerable exercises without duplicate labels or sound ambiguity', () => {
    for (const mission of MISSIONS) {
      expect(mission.introduction.length).toBeGreaterThan(60);
      expect(mission.notes.length).toBeGreaterThanOrEqual(3);
      expect(mission.exercises.length).toBeGreaterThanOrEqual(4);
      expect(mission.exercises.length).toBeLessThanOrEqual(7);
      expect(new Set(mission.exercises.map(exercise => exercise.id)).size).toBe(mission.exercises.length);
      for (const exercise of mission.exercises) {
        const ids = exercise.options.map(option => option.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(new Set(exercise.options.map(option => option.label)).size, `${mission.id}/${exercise.id}`).toBe(
          ids.length,
        );
        expect(exercise.answer.length).toBeGreaterThan(0);
        expect(exercise.answer.every(id => ids.includes(id))).toBe(true);
        if (exercise.kind === 'choice') expect(exercise.answer).toHaveLength(1);
        if (exercise.skill === 'initial-sound') {
          const letters = exercise.options.map(option => consonants.find(letter => letter.thaiChar === option.label));
          expect(letters.every(Boolean)).toBe(true);
          expect(new Set(letters.map(letter => letter?.startSound)).size).toBe(letters.length);
          const correct = exercise.options.find(option => option.id === exercise.answer[0]);
          if (!correct) throw new Error('Missing correct option');
          expect(exercise.prompt).not.toContain(correct.label);
        }
      }
    }
  });
});
