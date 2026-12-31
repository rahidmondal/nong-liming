import {
  extractMediaReferences,
  parseMedia,
  renderCardSide,
  renderTemplate,
  sanitizeCardHtml,
  sanitizeDeckCss,
} from '@/lib/template-engine';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db', () => ({
  getMediaUrl: vi.fn((filename: string) => Promise.resolve(`blob:mock/${filename}`)),
}));

describe('renderTemplate', () => {
  it('substitutes a single field', () => {
    const result = renderTemplate('{{Front}}', { Front: 'Hello' });
    expect(result).toBe('Hello');
  });

  it('substitutes multiple fields', () => {
    const result = renderTemplate('Q: {{Front}} A: {{Back}}', {
      Front: 'สวัสดี',
      Back: 'Hello',
    });
    expect(result).toBe('Q: สวัสดี A: Hello');
  });

  it('replaces {{FrontSide}} with provided frontSide', () => {
    const result = renderTemplate('{{FrontSide}}<hr>{{Back}}', { Back: 'Answer' }, '<b>Question</b>');
    expect(result).toBe('<b>Question</b><hr>Answer');
  });

  it('returns empty string for {{FrontSide}} when no frontSide provided', () => {
    const result = renderTemplate('{{FrontSide}}<hr>{{Back}}', { Back: 'Answer' });
    expect(result).toBe('<hr>Answer');
  });

  it('returns empty string for missing fields', () => {
    const result = renderTemplate('{{Missing}}', {});
    expect(result).toBe('');
  });

  it('handles fields with spaces in names', () => {
    const result = renderTemplate('{{ Front }}', { Front: 'trimmed' });
    expect(result).toBe('trimmed');
  });

  it('preserves HTML in field values', () => {
    const result = renderTemplate('{{Front}}', { Front: '<b>bold</b>' });
    expect(result).toBe('<b>bold</b>');
  });

  it('handles template with no placeholders', () => {
    const result = renderTemplate('static text', { Front: 'unused' });
    expect(result).toBe('static text');
  });
});

describe('parseMedia', () => {
  it('converts [sound:file.mp3] to audio element with blob url', async () => {
    const result = await parseMedia('[sound:hello.mp3]');
    expect(result).toContain('<audio');
    expect(result).toContain('blob:mock/hello.mp3');
    expect(result).toContain('controls');
    expect(result).not.toContain('autoplay');
  });

  it('converts multiple sound tags', async () => {
    const result = await parseMedia('[sound:a.mp3] text [sound:b.ogg]');
    expect(result).toContain('blob:mock/a.mp3');
    expect(result).toContain('blob:mock/b.ogg');
    expect(result.match(/<audio/g)).toHaveLength(2);
  });

  it('leaves text without sound tags unchanged', async () => {
    const input = 'plain text without media';
    expect(await parseMedia(input)).toBe(input);
  });

  it('resolves img tags with blob urls', async () => {
    const input = '<img src="photo.jpg">';
    const result = await parseMedia(input);
    expect(result).toContain('blob:mock/photo.jpg');
  });

  it('ignores img tags with http urls', async () => {
    const input = '<img src="http://example.com/photo.jpg">';
    const result = await parseMedia(input);
    expect(result).toBe(input);
  });

  it('escapes special characters in filenames', async () => {
    const result = await parseMedia('[sound:file "name".mp3]');
    expect(result).toContain('&quot;');
  });

  it('shows placeholder for missing sound media', async () => {
    const { getMediaUrl } = await import('@/lib/db');
    vi.mocked(getMediaUrl).mockResolvedValueOnce('');
    const result = await parseMedia('[sound:missing.mp3]');
    expect(result).toContain('card-media-missing');
    expect(result).toContain('missing.mp3');
  });
});

describe('renderCardSide', () => {
  it('renders a complete card side', async () => {
    const result = await renderCardSide('{{Front}}', { Front: 'Hello' });
    expect(result).toContain('<div class="anki-card">');
    expect(result).toContain('Hello');
  });

  it('wraps with scoped CSS when provided', async () => {
    const result = await renderCardSide('{{Front}}', { Front: 'Hello' }, { css: '.card { color: red; }' });
    expect(result).toContain('<style>');
    expect(result).toContain('.anki-card { color: red; }');
    expect(result).toContain('<div class="anki-card">');
    expect(result).toContain('Hello');
  });

  it('renders answer side with frontSide context', async () => {
    const result = await renderCardSide('{{FrontSide}}<hr>{{Back}}', { Back: 'World' }, { frontSide: 'Hello' });
    expect(result).toContain('Hello');
    expect(result).toContain('World');
  });

  it('prefixes FrontSide classes once on the answer side', async () => {
    const front = await renderCardSide('{{Front}}', { Front: '<span class="thai">ไทย</span>' });
    const answer = await renderCardSide(
      '{{FrontSide}}<hr id=answer>{{Back}}',
      { Back: '<span class="meaning">Thai</span>' },
      { frontSide: front, css: '.thai { color: red; }' },
    );
    expect(answer).toContain('class="deck-thai"');
    expect(answer).toContain('class="deck-meaning"');
    expect(answer).not.toContain('deck-deck-');
  });

  it('processes media tags in rendered output', async () => {
    const result = await renderCardSide('{{Audio}}', { Audio: '[sound:test.mp3]' });
    expect(result).toContain('<audio');
    expect(result).toContain('blob:mock/test.mp3');
  });
});

describe('extractMediaReferences', () => {
  it('extracts sound file references', () => {
    const refs = extractMediaReferences({
      Front: 'Question',
      Audio: '[sound:hello.mp3]',
    });
    expect(refs).toContain('hello.mp3');
  });

  it('extracts img src references', () => {
    const refs = extractMediaReferences({
      Front: '<img src="photo.jpg">',
    });
    expect(refs).toContain('photo.jpg');
  });

  it('extracts multiple references', () => {
    const refs = extractMediaReferences({
      Front: '[sound:a.mp3] <img src="b.png">',
      Back: '[sound:c.ogg]',
    });
    expect(refs).toHaveLength(3);
    expect(refs).toContain('a.mp3');
    expect(refs).toContain('b.png');
    expect(refs).toContain('c.ogg');
  });

  it('returns empty array for fields with no media', () => {
    const refs = extractMediaReferences({ Front: 'plain text', Back: 'more text' });
    expect(refs).toHaveLength(0);
  });
});

describe('sanitizeCardHtml', () => {
  it.each([
    ['<img src="x" onerror="alert(1)">', '<img src="x">'],
    ['<script>alert(1)</script>สวัสดี', 'สวัสดี'],
    ['<a href="javascript:alert(1)">go</a>', '<a>go</a>'],
    ['<a href=" JaVa\tScRipt:alert(1)">go</a>', '<a>go</a>'],
    ['<iframe src="https://evil.test"></iframe>ok', 'ok'],
    ['<svg><script>alert(1)</script></svg>ok', 'ok'],
    ['<div onclick="steal()" style="background-image:url(https://evil.test)">hi</div>', '<div>hi</div>'],
    ['<div style="position:fixed;inset:0;z-index:9999;transform:scale(2)">x</div>', '<div>x</div>'],
    ['<span style="background-image: \\75 rl(https://evil.test)">x</span>', '<span>x</span>'],
    ['<span style="color: var(--x); width: 100vw">x</span>', '<span>x</span>'],
    ['<img src="data:text/html,<script>alert(1)</script>">', '<img>'],
    ['<style>body{display:none}</style><b>bold</b>', '<b>bold</b>'],
    ['<custom-tag onmouseover="x()">kept</custom-tag>', 'kept'],
    ['<form action="https://evil.test"><input name="p"></form>after', 'after'],
  ])('strips %s', (input, expected) => {
    expect(sanitizeCardHtml(input)).toBe(expected);
  });

  it('keeps formatting and media from stored blobs', () => {
    const html =
      '<span style="color: red" class="deck-thai">ไทย</span><audio controls="" src="blob:mock/a.mp3" class="card-audio"></audio><img src="blob:mock/b.png" alt="pic">';
    expect(sanitizeCardHtml(html.replace('deck-thai', 'thai'))).toBe(html);
  });

  it('keeps only allowed inline declarations', () => {
    expect(
      sanitizeCardHtml('<span style="color: rgb(1, 2, 3); position: absolute; top: 0; font-size: 20px">x</span>'),
    ).toBe('<span style="color: rgb(1, 2, 3); font-size: 20px">x</span>');
  });

  it('prefixes deck classes so they cannot reach app utilities', async () => {
    const result = await renderCardSide('{{Front}}', { Front: '<div class="fixed inset-0 z-50">x</div>' });
    expect(result).toContain('<div class="deck-fixed deck-inset-0 deck-z-50">x</div>');
    expect(result).toMatch(/\.anki-card \{[^}]*contain: paint;[^}]*overflow: hidden;[^}]*isolation: isolate;/);
  });

  it('opens safe links in a new tab', () => {
    expect(sanitizeCardHtml('<a href="https://example.com">x</a>')).toBe(
      '<a href="https://example.com" target="_blank" rel="noopener noreferrer">x</a>',
    );
  });

  it('scopes deck CSS and drops imports, fonts, url beacons, escapes and overlays', () => {
    const css = [
      '@import url("https://evil.test/a.css");',
      '@font-face { font-family: x; src: url("https://evil.test/f.woff"); }',
      '.card { font-size: 24px; color: red; }',
      'body { background-color: black; }',
      '.hint { background-image: url("https://evil.test/beacon"); color: blue; }',
      '.esc { background-image: \\75 rl(https://evil.test); }',
      '.overlay { position: fixed; inset: 0; z-index: 9999; }',
      '@media (max-width: 600px) { .card .front { text-align: left; } }',
    ].join('\n');
    const result = sanitizeDeckCss(css);
    expect(result).not.toMatch(/import|font-face|url|evil|position|z-index|inset|\\/i);
    expect(result).toContain('.anki-card { font-size: 24px; color: red; }');
    expect(result).toContain('.anki-card body { background-color: black; }');
    expect(result).toContain('.anki-card .deck-hint { color: blue; }');
    expect(result).toContain('.anki-card .deck-front { text-align: left; }');
    expect(result).not.toContain('.overlay');
  });

  it('keeps deck selectors inside the card container', () => {
    const css = [
      '.card ~ * { display: none; }',
      '.card + div { display: none; }',
      '.card.night~p { color: red; }',
      '.card:not(.a, .b) ~ * { display: none; }',
      '.card:not(.a ~ .b) .c { color: red; }',
      '.card .a ~ .b { color: blue; }',
      '.card ~ *, .hint { color: green; }',
    ].join('\n');
    expect(sanitizeDeckCss(css).split('\n')).toEqual([
      '.anki-card:not(.deck-a ~ .deck-b) .deck-c { color: red; }',
      '.anki-card .deck-a ~ .deck-b { color: blue; }',
      '.anki-card .deck-hint { color: green; }',
    ]);
  });

  it('drops negative margins', () => {
    expect(sanitizeDeckCss('.card { margin-top: -500px; margin-left: 4px; }')).toBe('.anki-card { margin-left: 4px; }');
    expect(sanitizeCardHtml('<div style="margin: 0 -2em; padding: 4px">x</div>')).not.toContain('-2em');
  });

  it('marks a dropped video as missing media', () => {
    const result = sanitizeCardHtml('<video><source src="clip.mp4"></video>');
    expect(result).toBe('<span class="card-media-missing" title="Video: clip.mp4">🎞️ clip.mp4</span>');
  });

  it('sanitizes a rendered card while keeping blob audio', async () => {
    const result = await renderCardSide(
      '{{Front}}',
      { Front: '<img src="pic.png" onerror="alert(1)">[sound:a.mp3]' },
      { css: '.card { color: red; } </style><script>alert(1)</script>' },
    );
    expect(result).not.toContain('onerror');
    expect(result).not.toContain('</style><script>');
    expect(result).toContain('src="blob:mock/pic.png"');
    expect(result).toContain('<audio controls="" src="blob:mock/a.mp3"');
  });
});
