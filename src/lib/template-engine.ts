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

const CARD_BASE_CSS = `.anki-card {
  color: var(--foreground) !important;
  background-color: transparent !important;
  font-family: inherit !important;
  font-size: inherit !important;
  position: relative;
  contain: paint;
  overflow: hidden;
  isolation: isolate;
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
  background: var(--muted);
  color: var(--muted-foreground);
  border-radius: 0.375rem;
  font-size: 0.75rem;
  margin: 0.25rem 0;
}
`;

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
  const deckCss = options.css ? sanitizeDeckCss(options.css) : '';
  return `<style>
${deckCss}
${CARD_BASE_CSS}</style><div class="anki-card">${html}</div>`;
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
const ALLOWED_PROPERTY =
  /^(color|background-color|font(-[a-z-]+)?|text-[a-z-]+|line-height|letter-spacing|word-spacing|white-space|vertical-align|(margin|padding)(-(top|right|bottom|left))?|border(-(top|right|bottom|left))?(-(width|style|color))?|border(-(top|bottom)-(left|right))?-radius|border-collapse|border-spacing|display|(min-|max-)?(width|height))$/;
const SAFE_FUNCTIONS = new Set(['rgb', 'rgba', 'hsl', 'hsla']);
const DISPLAY_VALUES = new Set(['none', 'inline', 'block', 'inline-block']);
const VIEWPORT_UNIT = /\d(vw|vh|vmin|vmax|svw|svh|lvw|lvh|dvw|dvh|vi|vb)\b/i;

function isSafeDeclaration(property: string, value: string): boolean {
  const name = property.toLowerCase();
  if (!ALLOWED_PROPERTY.test(name)) return false;
  if (/[\\<>]/.test(value)) return false;
  for (const match of value.matchAll(/([a-z-]+)\s*\(/gi)) {
    if (!SAFE_FUNCTIONS.has(match[1].toLowerCase())) return false;
  }
  if (name.startsWith('margin') && /(^|[\s(,])-\.?\d/.test(value)) return false;
  if (name === 'display') return DISPLAY_VALUES.has(value.trim().toLowerCase());
  if (/(width|height)$/.test(name) && !name.startsWith('border')) return !VIEWPORT_UNIT.test(value);
  return true;
}

function safeDeclarations(style: CSSStyleDeclaration): string[] {
  const kept: string[] = [];
  for (let i = 0; i < style.length; i++) {
    const property = style.item(i);
    const value = style.getPropertyValue(property).trim();
    if (value && isSafeDeclaration(property, value)) kept.push(`${property}: ${value}`);
  }
  return kept;
}

const INTERNAL_CLASSES = new Set(['anki-card', 'card-audio', 'card-media-missing']);

function deckClass(name: string): string {
  return INTERNAL_CLASSES.has(name) || name.startsWith('deck-') ? name : `deck-${name}`;
}

function splitSelectorList(selectorText: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote = '';
  let current = '';
  for (const char of selectorText) {
    if (quote) {
      if (char === quote) quote = '';
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === '(' || char === '[') {
      depth++;
    } else if (char === ')' || char === ']') {
      depth--;
    } else if (char === ',' && depth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += char;
  }
  parts.push(current);
  return parts.map(part => part.trim()).filter(Boolean);
}

function leavesContainer(selector: string): boolean {
  let depth = 0;
  let quote = '';
  for (let i = 0; i < selector.length; i++) {
    const char = selector[i];
    if (quote) {
      if (char === quote) quote = '';
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === '(' || char === '[') {
      depth++;
    } else if (char === ')' || char === ']') {
      depth--;
    } else if (depth === 0 && /[\s>+~|]/.test(char)) {
      return /^\s*[+~|]/.test(selector.slice(i));
    }
  }
  return false;
}

function scopeSelector(selectorText: string): string | null {
  if (/[\\<>]/.test(selectorText)) return null;
  const scoped = splitSelectorList(selectorText)
    .map(part => {
      const mapped = part.replace(/\.(-?[_a-zA-Z][\w-]*)/g, (_match, name: string) =>
        name === 'card' ? '.anki-card' : `.${deckClass(name)}`,
      );
      return mapped.startsWith('.anki-card') ? mapped : `.anki-card ${mapped}`;
    })
    .filter(part => !leavesContainer(part));
  return scoped.length > 0 ? scoped.join(', ') : null;
}

function serializeRules(rules: CSSRuleList): string[] {
  const output: string[] = [];
  for (const rule of Array.from(rules)) {
    if (rule instanceof CSSStyleRule) {
      const selector = scopeSelector(rule.selectorText);
      const declarations = safeDeclarations(rule.style);
      if (selector && declarations.length > 0) output.push(`${selector} { ${declarations.join('; ')}; }`);
    } else if (rule instanceof CSSMediaRule) {
      const condition = rule.media.mediaText;
      const inner = serializeRules(rule.cssRules);
      if (!/[\\<>{}]/.test(condition) && inner.length > 0) output.push(`@media ${condition} { ${inner.join(' ')} }`);
    }
  }
  return output;
}

export function sanitizeDeckCss(css: string): string {
  if (typeof CSSStyleSheet === 'undefined') return '';
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    return serializeRules(sheet.cssRules).join('\n');
  } catch {
    return '';
  }
}

function sanitizeInlineStyle(element: HTMLElement): void {
  const raw = element.getAttribute('style');
  if (raw === null) return;
  const kept = raw.includes('\\') ? [] : safeDeclarations(element.style);
  if (kept.length > 0) element.setAttribute('style', kept.join('; '));
  else element.removeAttribute('style');
}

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
  return true;
}

function missingVideoMarker(video: Element): HTMLElement {
  const source = video.getAttribute('src') ?? video.querySelector('source')?.getAttribute('src') ?? '';
  const name = source && !/^[a-z][a-z0-9+.-]*:/i.test(source) ? source : 'Video';
  const marker = video.ownerDocument.createElement('span');
  marker.className = 'card-media-missing';
  marker.title = `Video: ${name}`;
  marker.textContent = `🎞️ ${name}`;
  return marker;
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
    if (tag === 'video') {
      element.replaceWith(missingVideoMarker(element));
      continue;
    }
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
    const classes = element.getAttribute('class');
    if (classes !== null) {
      const prefixed = classes.split(/\s+/).filter(Boolean).map(deckClass);
      if (prefixed.length > 0) element.setAttribute('class', prefixed.join(' '));
      else element.removeAttribute('class');
    }
    if (element instanceof HTMLElement) sanitizeInlineStyle(element);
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
