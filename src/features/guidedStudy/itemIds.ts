export function symbolItemId(thai: string): string {
  return `sym:${thai}`;
}

export function phraseItemId(thai: string): string {
  return `phr:${thai}`;
}

export function ruleItemId(day: number, index: number): string {
  return `rule:d${String(day).padStart(2, '0')}-${String(index + 1)}`;
}
