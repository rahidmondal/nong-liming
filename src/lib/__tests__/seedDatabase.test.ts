import { describe, expect, it, vi } from 'vitest';
import { STARTER_DECK_SIZE, starterCards } from '../seedDatabase';

vi.mock('../db', () => ({ db: {}, createNoteAndCard: vi.fn(), getOrCreateDefaultNoteType: vi.fn() }));

describe('beginner starter deck', () => {
  it('follows the letters in the order the course introduces them', async () => {
    const cards = await starterCards();
    expect(cards).toHaveLength(STARTER_DECK_SIZE);
    expect(cards.slice(0, 5).map(card => card.Front)).toEqual(['ม', 'น', 'ด', '–า', '–ี']);
    expect(cards.map(card => card.Front)).not.toContain('ฎ');
  });
});
