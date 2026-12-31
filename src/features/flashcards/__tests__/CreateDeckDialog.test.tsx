import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CreateDeckDialog } from '../CreateDeckDialog';

vi.mock('@/lib/db', () => ({ db: {} }));

function Page() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
        }}
      >
        New deck
      </button>
      <CreateDeckDialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
      />
    </>
  );
}

describe('create deck dialog', () => {
  it('is a modal that focuses the name, closes on Escape and returns focus', () => {
    render(<Page />);
    const trigger = screen.getByRole('button', { name: 'New deck' });
    trigger.focus();
    fireEvent.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Create New Deck' })).toHaveAttribute('aria-modal', 'true');
    const name = screen.getByLabelText(/Deck Name/);
    expect(name).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(name, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
