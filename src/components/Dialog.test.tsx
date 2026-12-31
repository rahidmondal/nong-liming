import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Dialog } from './Dialog';

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
        }}
      >
        Open
      </button>
      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        title="New deck"
      >
        <input aria-label="Deck name" />
      </Dialog>
    </>
  );
}

describe('Dialog', () => {
  it('opens as a labelled modal, closes on Escape and returns focus to its trigger', () => {
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Open' });
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'New deck' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('textbox', { name: 'Deck name' })).toHaveFocus();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('keeps Tab focus inside the dialog', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    const close = screen.getByRole('button', { name: 'Close' });
    close.focus();
    fireEvent.keyDown(close, { key: 'Tab' });
    expect(screen.getByRole('textbox', { name: 'Deck name' })).toHaveFocus();
  });
  it('keeps the page locked until the last of two dialogs closes, in any order', () => {
    const noop = () => undefined;
    const view = (outer: boolean, inner: boolean) => (
      <>
        <Dialog open={outer} onClose={noop} title="Outer">
          <p>outer</p>
        </Dialog>
        <Dialog open={inner} onClose={noop} title="Inner">
          <p>inner</p>
        </Dialog>
      </>
    );
    const { rerender } = render(view(true, true));
    expect(document.body.style.overflow).toBe('hidden');
    rerender(view(false, true));
    expect(document.body.style.overflow).toBe('hidden');
    rerender(view(false, false));
    expect(document.body.style.overflow).toBe('');
  });
});
