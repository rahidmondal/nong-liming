import { DAYS, phrasesOf, symbolKind } from './courseMissions';
import { phraseItemId, ruleItemId, symbolItemId } from './itemIds';
import type { CourseSymbol, ItemKind, Phrase } from './missionTypes';

interface ItemBase {
  id: string;
  introducedDay: number;
}

export type CourseItem =
  | (ItemBase & { kind: Exclude<ItemKind, 'phrase' | 'rule'>; symbol: CourseSymbol })
  | (ItemBase & { kind: 'phrase'; phrase: Phrase; readDay?: number })
  | (ItemBase & { kind: 'rule'; question: string; answer: string });

function symbolItemKind(symbol: CourseSymbol): Exclude<ItemKind, 'phrase' | 'rule'> {
  return symbolKind(symbol) ?? (symbol.name.includes('tone mark') ? 'tone' : 'sign');
}

function buildCatalog(): Map<string, CourseItem> {
  const catalog = new Map<string, CourseItem>();
  for (const content of DAYS) {
    const introducedDay = content.day;
    for (const symbol of content.newSymbols) {
      const id = symbolItemId(symbol.thai);
      if (!catalog.has(id)) catalog.set(id, { id, introducedDay, kind: symbolItemKind(symbol), symbol });
    }
    for (const field of ['speak', 'read'] as const) {
      for (const { day, ...phrase } of phrasesOf(introducedDay, field)) {
        const id = phraseItemId(phrase.thai);
        const known = catalog.get(id);
        if (!known)
          catalog.set(id, {
            id,
            introducedDay: day,
            kind: 'phrase',
            phrase,
            readDay: field === 'read' ? day : undefined,
          });
        else if (field === 'read' && known.kind === 'phrase' && known.readDay === undefined)
          catalog.set(id, { ...known, readDay: day });
      }
    }
    content.check.forEach((check, i) => {
      const id = ruleItemId(introducedDay, i);
      catalog.set(id, { id, introducedDay, kind: 'rule', question: check.q, answer: check.a });
    });
  }
  return catalog;
}

export const COURSE_ITEMS: ReadonlyMap<string, CourseItem> = buildCatalog();

export function itemsIntroducedOn(day: number): CourseItem[] {
  return [...COURSE_ITEMS.values()].filter(item => item.introducedDay === day);
}
