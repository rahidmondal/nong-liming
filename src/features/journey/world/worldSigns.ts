import type { SignTone } from '@/features/street/streetContent';
import type { Reading } from '@/features/street/thaiReading';

export const SIGN_WIDTH = 512;
export const SIGN_HEIGHT = 256;
export const BOARD_SHARE = 0.72;

const TONES: Record<SignTone, { bg: string; fg: string; border: string }> = {
  gold: { bg: '#f7c66d', fg: '#3b2410', border: '#9c6f1f' },
  jade: { bg: '#27635c', fg: '#fffbed', border: '#163e39' },
  plum: { bg: '#5b3a7a', fg: '#fffbed', border: '#2f1d42' },
  ivory: { bg: '#fffbed', fg: '#49305e', border: '#c9b48a' },
  red: { bg: '#b73a32', fg: '#fffbed', border: '#6e1f1a' },
  green: { bg: '#1f6b52', fg: '#fffbed', border: '#0f3d2e' },
  blue: { bg: '#23508a', fg: '#ffffff', border: '#132f55' },
  chalk: { bg: '#2e3b33', fg: '#f4f1e6', border: '#8a6a43' },
};

export const SIGN_FONT = 'Sarabun, "Noto Sans Thai", Tahoma, sans-serif';

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSign(
  ctx: CanvasRenderingContext2D,
  reading: Reading,
  tone: SignTone,
  english: string,
  blurSupported: boolean,
) {
  const colors = TONES[tone];
  const boardHeight = Math.round(SIGN_HEIGHT * BOARD_SHARE);
  ctx.clearRect(0, 0, SIGN_WIDTH, SIGN_HEIGHT);
  rounded(ctx, 6, 6, SIGN_WIDTH - 12, boardHeight - 12, 22);
  ctx.fillStyle = colors.bg;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = reading.readable ? '#ffd98a' : colors.border;
  ctx.stroke();
  if (reading.readable) {
    rounded(ctx, 18, 18, SIGN_WIDTH - 36, boardHeight - 36, 14);
    ctx.lineWidth = 3;
    ctx.strokeStyle = colors.border;
    ctx.stroke();
  }

  let size = 112;
  const measure = () => {
    ctx.font = `700 ${String(size)}px ${SIGN_FONT}`;
    return reading.glyphs.reduce((sum, glyph) => sum + ctx.measureText(glyph.text).width, 0);
  };
  let width = measure();
  const room = SIGN_WIDTH - 70;
  const tallest = boardHeight * 0.62;
  if (width > room || size > tallest) {
    const fit = Math.min((room / width) * size, tallest);
    size = Math.max(24, size - 4 * Math.ceil((size - fit) / 4));
    width = measure();
    while (width > room && size > 24) {
      size -= 4;
      width = measure();
    }
  }
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = colors.fg;
  let x = (SIGN_WIDTH - width) / 2;
  const y = boardHeight / 2 + size * 0.06;
  for (const glyph of reading.glyphs) {
    const advance = ctx.measureText(glyph.text).width;
    ctx.save();
    if (!glyph.known) {
      ctx.globalAlpha = 0.3;
      if (blurSupported) ctx.filter = `blur(${String(Math.max(2, size * 0.05))}px)`;
    }
    ctx.fillText(glyph.text, x, y);
    ctx.restore();
    x += advance;
  }

  const label = reading.readable ? english : `${String(reading.known)} of ${String(reading.total)}`;
  ctx.font = `600 30px ${SIGN_FONT}`;
  const labelWidth = ctx.measureText(label).width + (reading.readable ? 74 : 44);
  const chipX = (SIGN_WIDTH - labelWidth) / 2;
  const chipY = boardHeight + 8;
  rounded(ctx, chipX, chipY, labelWidth, 48, 24);
  ctx.fillStyle = '#fffbf5';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = reading.readable ? '#15803d' : '#d9cde3';
  ctx.stroke();
  ctx.fillStyle = reading.readable ? '#15803d' : '#706679';
  ctx.textBaseline = 'middle';
  if (reading.readable) {
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(chipX + 24, chipY + 25);
    ctx.lineTo(chipX + 33, chipY + 33);
    ctx.lineTo(chipX + 49, chipY + 15);
    ctx.stroke();
    ctx.fillText(label, chipX + 58, chipY + 25);
  } else {
    ctx.fillText(label, chipX + 22, chipY + 25);
  }
}

export type Badge = 'ready' | 'locked' | 'done';

export function drawBadge(ctx: CanvasRenderingContext2D, badge: Badge) {
  const s = 128;
  ctx.clearRect(0, 0, s, s);
  ctx.beginPath();
  ctx.arc(64, 60, 46, 0, Math.PI * 2);
  if (badge === 'ready') {
    ctx.moveTo(40, 96);
    ctx.lineTo(34, 122);
    ctx.lineTo(62, 104);
  }
  ctx.fillStyle = badge === 'ready' ? '#8a2be2' : badge === 'done' ? '#15803d' : '#efe6f7';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (badge === 'ready') {
    ctx.fillStyle = '#ffffff';
    for (const dx of [-18, 0, 18]) {
      ctx.beginPath();
      ctx.arc(64 + dx, 60, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (badge === 'done') {
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(44, 62);
    ctx.lineTo(58, 76);
    ctx.lineTo(86, 44);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#7d5a8c';
    rounded(ctx, 42, 56, 44, 32, 6);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#7d5a8c';
    ctx.beginPath();
    ctx.arc(64, 56, 13, Math.PI, 0);
    ctx.stroke();
  }
}

export function drawRideBoard(ctx: CanvasRenderingContext2D) {
  const s = 128;
  ctx.clearRect(0, 0, s, s);
  rounded(ctx, 6, 6, s - 12, s - 12, 18);
  ctx.fillStyle = '#fffbed';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#c8453b';
  ctx.stroke();
  ctx.fillStyle = '#c8453b';
  rounded(ctx, 22, 44, 62, 38, 6);
  ctx.fill();
  rounded(ctx, 80, 54, 28, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#fffbed';
  ctx.fillRect(30, 52, 14, 12);
  ctx.fillRect(50, 52, 14, 12);
  ctx.fillRect(88, 60, 12, 10);
  ctx.fillStyle = '#2b2b33';
  for (const cx of [38, 92]) {
    ctx.beginPath();
    ctx.arc(cx, 86, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}
