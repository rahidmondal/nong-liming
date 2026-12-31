import { getMediaUrl } from '@/lib/db';

const FIELD_PATTERN = /\{\{([^{}]+)\}\}/g;
const SOUND_PATTERN = /\[sound:([^\]]+)\]/g;
const IMG_SRC_PATTERN = /<img([^>]+)src=(?:["']([^"']+)["']|([^\s>]+))/gi;

export function renderTemplate(template: string, fields: Record<string, string>, frontSide?: string): string {
  return template.replace(FIELD_PATTERN, (_match, fieldName: string) => {
    const trimmed = fieldName.trim();

    if (trimmed === 'FrontSide') {
      return frontSide ?? '';
    }

    return fields[trimmed] ?? '';
  });
}

export async function parseMedia(html: string): Promise<string> {
  let result = html;

  const soundMatches = [...html.matchAll(new RegExp(SOUND_PATTERN.source, 'g'))];
  for (const match of soundMatches) {
    const filename = match[1].trim();
    const blobUrl = await getMediaUrl(filename);
    if (blobUrl) {
      result = result.replace(match[0], `<audio controls src="${escapeAttr(blobUrl)}" class="card-audio"></audio>`);
    } else {
      // No blob found — show a muted indicator instead of broken audio
      result = result.replace(
        match[0],
        `<span class="card-media-missing" title="Audio: ${escapeAttr(filename)}">🔇 ${escapeAttr(filename)}</span>`,
      );
    }
  }

  const imgMatches = [...html.matchAll(new RegExp(IMG_SRC_PATTERN.source, 'gi'))];
  for (const match of imgMatches) {
    const filename = (match[2] || match[3] || '').trim();
    if (!filename) continue;

    if (
      filename.startsWith('http://') ||
      filename.startsWith('https://') ||
      filename.startsWith('blob:') ||
      filename.startsWith('data:')
    ) {
      continue;
    }

    const blobUrl = await getMediaUrl(filename);
    if (blobUrl) {
      result = result.replace(match[0], `<img${match[1]}src="${escapeAttr(blobUrl)}"`);
    } else {
      result = result.replace(
        match[0],
        `<span class="card-media-missing" title="Image: ${escapeAttr(filename)}">🖼️ ${escapeAttr(filename)}</span`,
      );
    }
  }

  return result;
}

export async function renderCardSide(
  template: string,
  fields: Record<string, string>,
  options: {
    frontSide?: string;
    css?: string;
  } = {},
): Promise<string> {
  let html = renderTemplate(template, fields, options.frontSide);

  html = sanitizeCardHtml(await parseMedia(html));

  if (options.css) {
    const scopedCss = options.css
      .replace(/</g, '\\3c ')
      .replace(/\.card\s*\{/g, '.anki-card {')
      .replace(/\.card\./g, '.anki-card.');

    html = `<style>
${scopedCss}
/* Theme-adaptive overrides — inherit app colors */
.anki-card {
  color: var(--foreground) !important;
  background-color: transparent !important;
}
.anki-card img {
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
  display: block;
  margin: 0.5rem auto;
}
.anki-card audio,
.anki-card .card-audio {
  display: block;
  width: 100%;
  max-width: 280px;
  margin: 0.75rem auto;
  border-radius: 0.5rem;
}
.card-media-missing {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  background: hsl(var(--muted));
  color: hsl(var(--muted-foreground));
  border-radius: 0.375rem;
  font-size: 0.75rem;
  margin: 0.25rem 0;
}
</style><div class="anki-card">${html}</div>`;
  } else {
    html = `<style>
.anki-card img {
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
  display: block;
  margin: 0.5rem auto;
}
.anki-card audio,
.anki-card .card-audio {
  display: block;
  width: 100%;
  max-width: 280px;
  margin: 0.75rem auto;
  border-radius: 0.5rem;
}
.card-media-missing {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  background: hsl(var(--muted));
  color: hsl(var(--muted-foreground));
  border-radius: 0.375rem;
  font-size: 0.75rem;
  margin: 0.25rem 0;
}
</style><div class="anki-card">${html}</div>`;
  }

  return html;
}

export function extractMediaReferences(fields: Record<string, string>): string[] {
  const refs: string[] = [];

  for (const value of Object.values(fields)) {
    let match: RegExpExecArray | null;
    const soundRegex = /\[sound:([^\]]+)\]/g;
    while ((match = soundRegex.exec(value)) !== null) {
      refs.push(match[1].trim());
    }

    const imgRegex = /<img[^>]+src=(?:["']([^"']+)["']|([^\s>]+))/gi;
    while ((match = imgRegex.exec(value)) !== null) {
      const filename = (match[1] || match[2] || '').trim();
      if (filename) refs.push(filename);
    }
  }

  return refs;
}

const DROPPED_TAGS = new Set([
  'applet',
  'base',
  'button',
  'canvas',
  'dialog',
  'embed',
  'form',
  'frame',
  'frameset',
  'head',
  'iframe',
  'input',
  'link',
  'math',
  'meta',
  'noscript',
  'object',
  'option',
  'script',
  'select',
  'style',
  'svg',
  'template',
  'textarea',
  'title',
  'video',
]);

const ALLOWED_TAGS = new Set([
  'a',
  'abbr',
  'audio',
  'b',
  'big',
  'blockquote',
  'br',
  'caption',
  'center',
  'code',
  'col',
  'colgroup',
  'dd',
  'del',
  'div',
  'dl',
  'dt',
  'em',
  'figcaption',
  'figure',
  'font',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
  'i',
  'img',
  'ins',
  'kbd',
  'li',
  'mark',
  'ol',
  'p',
  'pre',
  'q',
  'rb',
  'rp',
  'rt',
  'ruby',
  's',
  'small',
  'source',
  'span',
  'strike',
  'strong',
  'sub',
  'sup',
  'table',
  'tbody',
  'td',
  'tfoot',
  'th',
  'thead',
  'tr',
  'u',
  'ul',
]);

const GLOBAL_ATTRS = new Set(['class', 'title', 'lang', 'dir', 'style', 'align', 'valign']);

const TAG_ATTRS: Record<string, Set<string> | undefined> = {
  a: new Set(['href']),
  audio: new Set(['src', 'controls']),
  col: new Set(['span', 'width']),
  colgroup: new Set(['span', 'width']),
  font: new Set(['color', 'face', 'size']),
  img: new Set(['src', 'alt', 'width', 'height']),
  li: new Set(['value']),
  ol: new Set(['start', 'type']),
  source: new Set(['src', 'type']),
  table: new Set(['border', 'cellpadding', 'cellspacing', 'width']),
  td: new Set(['colspan', 'rowspan', 'width', 'height']),
  th: new Set(['colspan', 'rowspan', 'width', 'height']),
};

const URL_ATTRS = new Set(['src', 'href']);
const UNSAFE_STYLE = /url\s*\(|expression\s*\(|@import|javascript:|behavior\s*:|-moz-binding/i;

function isSafeUrl(value: string, attr: string): boolean {
  const compact = value.replace(/[\u0000-\u0020]/g, '').toLowerCase();
  const scheme = /^([a-z][a-z0-9+.-]*):/.exec(compact)?.[1];
  if (scheme === undefined) return true;
  if (scheme === 'http' || scheme === 'https') return true;
  if (attr === 'href') return scheme === 'mailto';
  if (scheme === 'blob') return true;
  return compact.startsWith('data:image/') || compact.startsWith('data:audio/');
}

function isAllowedAttr(tag: string, name: string, value: string): boolean {
  if (!GLOBAL_ATTRS.has(name) && !TAG_ATTRS[tag]?.has(name)) return false;
  if (URL_ATTRS.has(name)) return isSafeUrl(value, name);
  if (name === 'style') return !UNSAFE_STYLE.test(value);
  return true;
}

function cleanChildren(parent: Node): void {
  for (const child of Array.from(parent.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) continue;
    if (child.nodeType !== Node.ELEMENT_NODE) {
      child.remove();
      continue;
    }
    const element = child as Element;
    const tag = element.tagName.toLowerCase();
    if (DROPPED_TAGS.has(tag)) {
      element.remove();
      continue;
    }
    cleanChildren(element);
    if (!ALLOWED_TAGS.has(tag)) {
      element.replaceWith(...Array.from(element.childNodes));
      continue;
    }
    for (const attr of Array.from(element.attributes)) {
      if (!isAllowedAttr(tag, attr.name.toLowerCase(), attr.value)) element.removeAttribute(attr.name);
    }
    if (tag === 'a' && element.hasAttribute('href')) {
      element.setAttribute('target', '_blank');
      element.setAttribute('rel', 'noopener noreferrer');
    }
  }
}

export function sanitizeCardHtml(html: string): string {
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  cleanChildren(body);
  return body.innerHTML;
}

export function htmlToText(html: string): string {
  return new DOMParser().parseFromString(html, 'text/html').body.textContent;
}

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
