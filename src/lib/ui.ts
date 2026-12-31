export const card = 'rounded-3xl border border-border bg-card';

export const tile = 'rounded-2xl border border-border bg-card';

export const tileLink = 'rounded-2xl border border-border bg-card hover:border-primary transition-colors';

export const callout = 'rounded-2xl border border-primary/20 bg-primary/5';

export const sectionTitle = 'text-xl font-bold';

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed';

export const buttonPrimary = `${buttonBase} bg-primary text-primary-foreground hover:bg-primary/90`;

export const buttonSecondary = `${buttonBase} border border-border bg-card text-foreground hover:bg-muted`;

export const buttonSoft = `${buttonBase} bg-primary/10 text-primary hover:bg-primary/15`;

export const buttonDestructive = `${buttonBase} bg-destructive text-destructive-foreground hover:bg-destructive/90`;

export const buttonLarge = 'rounded-2xl px-5 py-4 text-base font-bold';

export const iconButton =
  'inline-flex items-center justify-center rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-50';

export const segmentedList = 'flex gap-1 rounded-2xl bg-muted p-1';

export function segmentedItem(active: boolean): string {
  return `flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
    active ? 'bg-card text-primary ring-1 ring-border' : 'text-muted-foreground hover:text-foreground'
  }`;
}

export const answerRight = 'border-success bg-success/10';

export const answerWrong = 'border-destructive bg-destructive/10';

export const feedbackRight = 'border-success/30 bg-success/10';

export const feedbackWrong = 'border-destructive/30 bg-destructive/10';
