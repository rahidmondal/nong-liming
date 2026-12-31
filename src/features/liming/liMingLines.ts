const MILESTONE_LINES: Record<number, string> = {
  5: 'Day 5 done. You can say hello to my family now!',
  10: 'Day 10 done. You can ask the price at the market now!',
  15: 'Day 15 done. You can ask where things are and take a taxi now!',
  20: 'Day 20 done. You can read your first tone marks now!',
  25: 'Day 25 done. You can ask for the bill now!',
  30: 'Day 30 done. You passed the core checkpoint!',
  35: 'Day 35 done. You can read all four tone marks now!',
  40: 'Day 40 done. You can read prices and opening hours now!',
  45: 'Day 45 done. You finished the course. See you in Pattaya!',
};

const CHEERS = [
  'Nice work! One more day closer to Pattaya.',
  'Well done! Your Thai grows a little every day.',
  'Great job! I can’t wait to hear you say it in person.',
];

export function milestoneLine(day: number): string | null {
  return MILESTONE_LINES[day] ?? null;
}

export function lessonCheer(day: number): string {
  return milestoneLine(day) ?? CHEERS[day % CHEERS.length];
}
