/**
 * Accessibility gate over the shipped UI.
 *
 * The check runs the real app in the same Vite + headless Chrome harness as the layout
 * budgets, then reads the DOM for the title screen and every measured gameplay screen at
 * 1280 and 768, and for the two failure panels (a render fault and a content-load fault) at
 * the same widths. It fails on missing language/title/landmarks, unnamed controls, missing
 * image alt text, duplicate ids, broken ARIA/label references, hidden focusable content
 * and skipped heading levels. Every assertion is a DOM or page-level fact; no static
 * source pattern stands in for a rendered screen.
 *
 * Text contrast is measured at rest and again with `:hover`, `:active` and `:focus-visible`
 * forced on each visible control in turn (`CSS.forcePseudoState`), so a pressed or focused
 * colour is checked rather than assumed. A control whose colour changes in a forced state is
 * re-read as text against its painted background in that state.
 *
 * Each control's focus cue is then read as a non-text component at 3:1 — its outline, a changed
 * border or box-shadow, or a changed SVG stroke or fill — and every surface's Tab order is
 * walked with real keypresses. One definition of "control" (`CONTROL_SELECTOR`) governs all
 * three readings, so a control cannot be measured by one and silently skipped by another.
 *
 * Usage: `pnpm ui:a11y`
 */

import { A11Y_VIEWPORTS, MEASURE_HEIGHT, MEASURE_SCREENS } from '../src/ui/measureScreens'
import { REGION_THEMES } from '../src/ui/regions'
import { withBrowser } from './ui-measure'

/**
 * One definition of "control" for the whole gate: everything a player can operate or type
 * into, plus the disclosures. The resting pass, the forced-state pass and the indicator pass
 * all use it, so the readings agree on what a control is.
 */
const CONTROL_SELECTOR =
  'button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"]'

/**
 * Controls plus anything made focusable by `tabindex`: a ring is painted on those too, and
 * the Tab walk has to see them. The state pass filters `tabindex="-1"` out below.
 */
const FOCUSABLE_SELECTOR = `${CONTROL_SELECTOR}, [tabindex]`

/**
 * The pointer and focus policy (ADR-0091). The game is not a document: prose and labels do
 * not take a text selection and do not show an I-beam, and a Tab stop is something a player
 * can operate. A scrollable reading panel is the one exception, because the keyboard needs
 * it to scroll. Read on every surface, so a decorative `tabindex` or a selectable paragraph
 * fails here instead of shipping.
 */
export const POINTER_POLICY = `(() => {
  const problems = [];
  const body = getComputedStyle(document.body);
  if (body.userSelect !== 'none') {
    problems.push('the page still takes a text selection (body user-select: ' + body.userSelect + ')');
  }
  if (body.cursor !== 'default') {
    problems.push('the page still shows a text cursor (body cursor: ' + body.cursor + ')');
  }
  const hiddenByAncestor = (node) => {
    let current = node;
    while (current && current !== document.documentElement) {
      if (current.getAttribute && current.getAttribute('aria-hidden') === 'true') return true;
      current = current.parentElement;
    }
    return false;
  };
  const visible = (node) => {
    if (!(node instanceof Element)) return false;
    if (hiddenByAncestor(node)) return false;
    const style = getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const FIELD = 'input, textarea, select, [contenteditable="true"], .selectable';
  const prose = [
    ...document.querySelectorAll(
      'p, li, dd, dt, h1, h2, h3, h4, blockquote, .story, .beat, .note, text',
    ),
  ];
  const selectable = prose.filter(
    (node) =>
      visible(node) &&
      !node.closest(FIELD) &&
      getComputedStyle(node).userSelect !== 'none',
  );
  if (selectable.length > 0) {
    const first = selectable[0];
    const text = (first.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40);
    problems.push(
      selectable.length + ' pieces of prose still take a text selection, e.g. "' + text + '"',
    );
  }
  // A field a player types in, and a string the game expects them to copy, must still take a
  // selection: the page-wide rule must not swallow them.
  const copyable = [
    ...document.querySelectorAll(
      'input, textarea, [contenteditable="true"], .selectable, [data-copy]',
    ),
  ].filter((node) => visible(node));
  const swallowed = copyable.filter(
    (node) => getComputedStyle(node).userSelect !== 'text',
  );
  if (swallowed.length > 0) {
    const first = swallowed[0];
    problems.push(
      swallowed.length +
        ' fields or copyable strings cannot be selected, e.g. <' +
        first.tagName.toLowerCase() +
        ' class="' +
        (first.getAttribute('class') || '') +
        '">',
    );
  }
  const OPERABLE =
    'button, a[href], input, select, textarea, summary, [role="button"], [role="link"], ' +
    '[role="tab"], [role="checkbox"], [role="radio"], [role="switch"], [role="slider"], ' +
    '[role="combobox"], [role="spinbutton"]';
  const scrolls = (node) =>
    node.scrollHeight > node.clientHeight + 1 || node.scrollWidth > node.clientWidth + 1;
  const stops = [...document.querySelectorAll('[tabindex]')].filter(
    (node) => node.tabIndex >= 0 && visible(node),
  );
  const stray = stops.filter(
    (node) =>
      !node.matches(OPERABLE) &&
      !(node.matches('[role="tabpanel"]') && scrolls(node)),
  );
  if (stray.length > 0) {
    const first = stray[0];
    problems.push(
      stray.length +
        ' tab stops are not controls, e.g. <' +
        first.tagName.toLowerCase() +
        ' class="' +
        (first.getAttribute('class') || '') +
        '">',
    );
  }
  return problems;
})()`

export interface A11yImage {
  src: string
  alt: string | null
  decorative: boolean
  hidden: boolean
}

export interface A11yControl {
  tag: string
  text: string
  name: string
  hidden: boolean
}

export interface A11yHeading {
  level: number
  text: string
}

export interface ContrastFinding {
  label: string
  text: string
  color: string
  background: string
  ratio: number
  threshold: number
  /** The control state the run was read in: `rest`, `hover` or `focus`. */
  state?: string
  /** `text` for a text run, `indicator` for a control's focus cue, `unread-indicator` for a
   * focus cue the gate cannot measure. */
  kind?: 'text' | 'indicator' | 'unread-indicator'
}

export interface A11ySnapshot {
  surface: string
  width: number
  lang: string
  title: string
  mains: number
  headings: A11yHeading[]
  images: A11yImage[]
  controls: A11yControl[]
  duplicateIds: string[]
  brokenReferences: string[]
  hiddenFocusable: string[]
  contrast: ContrastFinding[]
  contrastChecked: number
  contrastUnresolved: number
}

export function accessibilityProblems(snapshot: A11ySnapshot): string[] {
  const problems: string[] = []
  const where = `${snapshot.surface} at ${snapshot.width}`
  if (!snapshot.lang.trim()) problems.push(`${where}: the document has no lang`)
  if (!snapshot.title.trim()) problems.push(`${where}: the document has no title`)
  if (snapshot.mains !== 1) {
    problems.push(`${where}: expected one main landmark, found ${snapshot.mains}`)
  }
  if (snapshot.headings.length === 0) problems.push(`${where}: the screen has no heading`)

  let previous = 0
  for (const heading of snapshot.headings) {
    if (!heading.text.trim()) problems.push(`${where}: an empty heading at level ${heading.level}`)
    if (previous > 0 && heading.level > previous + 1) {
      problems.push(
        `${where}: heading level ${heading.level} follows ${previous} without an intermediate level`,
      )
    }
    previous = heading.level
  }

  for (const image of snapshot.images) {
    if (image.hidden) continue
    if (image.alt === null) problems.push(`${where}: image ${image.src} has no alt attribute`)
    else if (!image.decorative && !image.alt.trim()) {
      problems.push(`${where}: image ${image.src} has empty alt text but is not decorative`)
    }
  }

  for (const control of snapshot.controls) {
    if (control.hidden) continue
    if (!control.name.trim()) {
      problems.push(
        `${where}: ${control.tag} has no accessible name (${control.text.slice(0, 60)})`,
      )
    }
  }

  for (const id of snapshot.duplicateIds) problems.push(`${where}: duplicate id ${id}`)
  for (const reference of snapshot.brokenReferences) {
    problems.push(`${where}: broken ARIA or label reference ${reference}`)
  }
  for (const selector of snapshot.hiddenFocusable) {
    problems.push(`${where}: focusable content is inside aria-hidden (${selector})`)
  }
  problems.push(...contrastProblems(snapshot))
  return problems
}

/** The contrast findings of one snapshot, as gate problems. Also used for forced states. */
export function contrastProblems(snapshot: A11ySnapshot): string[] {
  const problems: string[] = []
  const where = `${snapshot.surface} at ${snapshot.width}`
  for (const finding of snapshot.contrast) {
    if (finding.kind === 'unread-indicator') {
      problems.push(
        `${where}: the focus cue on ${finding.label} is not one the gate can read ` +
          `(${finding.text}); give it an outline, border, shadow or stroke`,
      )
      continue
    }
    if (finding.ratio >= finding.threshold) continue
    if (finding.kind === 'indicator') {
      problems.push(
        `${where}: ${finding.label} focus indicator (${finding.text}) reads at ` +
          `${finding.ratio.toFixed(2)}:1 against ${finding.background}, below ` +
          `${finding.threshold}:1`,
      )
      continue
    }
    const state = finding.state && finding.state !== 'rest' ? ` on ${finding.state}` : ''
    problems.push(
      `${where}: ${finding.label}${state} reads at ${finding.ratio.toFixed(2)}:1, below ` +
        `${finding.threshold}:1 (${finding.color} on ${finding.background}; ` +
        `"${finding.text.slice(0, 48)}")`,
    )
  }
  return problems
}

const COLLECT = `(() => {
  const surface = window.__a11ySurface;
  const width = window.innerWidth;
  const state = window.__a11yState || 'rest';
  const only = window.__a11yControl || null;
  const hiddenByAncestor = (node) => {
    let current = node;
    while (current && current !== document.documentElement) {
      if (current.getAttribute && current.getAttribute('aria-hidden') === 'true') return true;
      current = current.parentElement;
    }
    return false;
  };
  const visible = (node) => {
    if (!(node instanceof Element)) return false;
    if (hiddenByAncestor(node)) return false;
    const style = getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const textOf = (node) => (node.innerText || node.textContent || '').replace(/\\s+/g, ' ').trim();
  const nameOf = (node) => {
    const aria = node.getAttribute('aria-label');
    if (aria && aria.trim()) return aria.trim();
    const labelledby = node.getAttribute('aria-labelledby');
    if (labelledby) {
      const text = labelledby
        .split(/\\s+/)
        .map((id) => document.getElementById(id))
        .filter(Boolean)
        .map(textOf)
        .join(' ')
        .trim();
      if (text) return text;
    }
    if (node instanceof HTMLInputElement) {
      if (node.labels && node.labels.length) return [...node.labels].map(textOf).join(' ').trim();
      if (node.type === 'button' || node.type === 'submit' || node.type === 'reset') {
        return (node.value || '').trim();
      }
      if (node.alt) return node.alt.trim();
    }
    if (node instanceof HTMLSelectElement || node instanceof HTMLTextAreaElement) {
      if (node.labels && node.labels.length) return [...node.labels].map(textOf).join(' ').trim();
    }
    const title = node.getAttribute('title');
    if (title && title.trim()) return title.trim();
    return textOf(node);
  };
  const images = [...document.images].map((image) => {
    const decorative =
      image.getAttribute('role') === 'presentation' ||
      image.getAttribute('role') === 'none' ||
      hiddenByAncestor(image);
    return {
      src: image.currentSrc || image.getAttribute('src') || '(no src)',
      alt: image.getAttribute('alt'),
      decorative,
      hidden: !visible(image),
    };
  });
  const controlSelector = ${JSON.stringify(CONTROL_SELECTOR)};
  const controls = [...document.querySelectorAll(controlSelector)].map((node) => ({
    tag:
      node.getAttribute('role') ||
      (node.tagName === 'A' ? 'link' : node.tagName.toLowerCase()),
    text: textOf(node),
    name: nameOf(node),
    hidden: !visible(node) || node.hasAttribute('disabled'),
  }));
  const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
    .filter(visible)
    .map((node) => ({ level: Number(node.tagName.slice(1)), text: textOf(node) }))
    .filter((heading) => heading.text);
  const ids = new Map();
  for (const node of document.querySelectorAll('[id]')) {
    const id = node.getAttribute('id');
    if (!id) continue;
    ids.set(id, (ids.get(id) || 0) + 1);
  }
  const duplicateIds = [...ids.entries()].filter(([, count]) => count > 1).map(([id]) => id);
  const referenceSelector = '[aria-labelledby], [aria-describedby], [aria-controls], label[for]';
  const brokenReferences = [];
  for (const node of document.querySelectorAll(referenceSelector)) {
    for (const attribute of ['aria-labelledby', 'aria-describedby', 'aria-controls']) {
      const value = node.getAttribute(attribute);
      if (!value) continue;
      for (const id of value.split(/\\s+/)) {
        if (id && !document.getElementById(id)) brokenReferences.push(attribute + '=' + id);
      }
    }
    const target = node.getAttribute('for');
    if (target && !document.getElementById(target)) brokenReferences.push('for=' + target);
  }
  const hiddenFocusable = [...document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea, [tabindex]')]
    .filter((node) => node instanceof HTMLElement)
    .filter((node) => {
      const tabindex = node.getAttribute('tabindex');
      return tabindex !== null ? Number(tabindex) >= 0 : true;
    })
    .filter((node) => visible(node))
    .filter((node) => hiddenByAncestor(node))
    .map((node) => node.tagName.toLowerCase());
  const isSpace = (ch) => ch.charCodeAt(0) <= 32 || ch.charCodeAt(0) === 160;
  const normalize = (value) => {
    let out = '';
    let pending = false;
    for (const ch of value) {
      if (isSpace(ch)) {
        pending = true;
        continue;
      }
      if (pending && out) out += ' ';
      pending = false;
      out += ch;
    }
    return out;
  };
  const parseColor = (value) => {
    const text = String(value);
    const open = text.indexOf('(');
    if (open < 0) return null;
    const body = text.slice(open + 1, text.lastIndexOf(')'));
    const tokens = [];
    let current = '';
    for (const ch of body) {
      if (ch === ',' || ch === '/' || isSpace(ch)) {
        if (current) {
          tokens.push(current);
          current = '';
        }
        continue;
      }
      current += ch;
    }
    if (current) tokens.push(current);
    if (tokens.length < 3) return null;
    const numbers = tokens.map(Number);
    if (numbers.slice(0, 3).some((number) => Number.isNaN(number))) return null;
    const alpha = numbers.length > 3 ? numbers[3] : 1;
    return {
      r: numbers[0],
      g: numbers[1],
      b: numbers[2],
      a: Number.isNaN(alpha) ? 1 : alpha,
    };
  };
  const channel = (value) => {
    const scaled = value / 255;
    return scaled <= 0.03928 ? scaled / 12.92 : Math.pow((scaled + 0.055) / 1.055, 2.4);
  };
  const luminance = (color) =>
    0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
  const over = (top, bottom) => ({
    r: top.r * top.a + bottom.r * (1 - top.a),
    g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a),
    a: 1,
  });
  const format = (color) =>
    'rgb(' + Math.round(color.r) + ', ' + Math.round(color.g) + ', ' + Math.round(color.b) + ')';
  const labelOf = (node) => {
    const id = node.getAttribute('id');
    // An SVG element's className is an animated object, so the attribute is read
    // instead: otherwise every chart mark is reported as a bare rect and names nothing.
    const raw =
      node.getAttribute('class') || (typeof node.className === 'string' ? node.className : '');
    const className = normalize(raw)
      .split(' ')
      .filter(Boolean)
      .join('.');
    const name =
      node.getAttribute('aria-label') ||
      node.getAttribute('title') ||
      normalize(node.textContent || '').slice(0, 40);
    return (
      node.tagName.toLowerCase() +
      (id ? '#' + id : '') +
      (className ? '.' + className : '') +
      (name ? ' "' + normalize(name).slice(0, 40) + '"' : '')
    );
  };
  const colorsIn = (value) => {
    const found = [];
    let index = 0;
    while (index < value.length) {
      const start = value.indexOf('rgb', index);
      if (start < 0) break;
      const open = value.indexOf('(', start);
      const close = value.indexOf(')', open);
      if (open < 0 || close < 0) break;
      const parsed = parseColor(value.slice(start, close + 1));
      if (parsed) found.push(parsed);
      index = close + 1;
    }
    return found;
  };
  const backgroundOf = (node) => {
    const layers = [];
    let current = node;
    while (current) {
      const style = getComputedStyle(current);
      const image = style.backgroundImage || 'none';
      const gradient = image.indexOf('gradient') >= 0 ? colorsIn(image) : [];
      const color = parseColor(style.backgroundColor);
      if (gradient.length > 0) {
        const base = color && color.a >= 1 ? color : null;
        const painted = gradient.map((stop) =>
          stop.a >= 1 ? stop : base ? over(stop, base) : null,
        );
        if (painted.every((entry) => entry !== null)) {
          let result = painted;
          for (let index = layers.length - 1; index >= 0; index -= 1) {
            result = result.map((entry) => over(layers[index], entry));
          }
          return result;
        }
      } else if (image !== 'none') {
        return null;
      }
      if (color && color.a > 0) {
        layers.push(color);
        if (color.a >= 1) break;
      }
      current = current.parentElement;
    }
    if (layers.length === 0 || layers[layers.length - 1].a < 1) return null;
    let base = layers[layers.length - 1];
    for (let index = layers.length - 2; index >= 0; index -= 1) base = over(layers[index], base);
    return [base];
  };
  const contrast = [];
  const seen = new Set();
  let contrastChecked = 0;
  let contrastUnresolved = 0;
  for (const node of document.body.querySelectorAll('*')) {
    // SVG text paints with fill, not color, so the walk has to reach SVG elements too.
    if (!(node instanceof Element)) continue;
    if (!visible(node)) continue;
    if (only !== null && !node.closest(only)) continue;
    let ownText = '';
    for (const child of node.childNodes) {
      if (child.nodeType === 3 && child.textContent && child.textContent.trim()) {
        ownText += ' ' + child.textContent.trim();
      }
    }
    ownText = normalize(ownText);
    if (!ownText) continue;
    if (node.closest('[disabled], [aria-disabled="true"]')) continue;
    const style = getComputedStyle(node);
    if (Number(style.opacity) === 0) continue;
    const foreground = parseColor(node instanceof SVGElement ? style.fill : style.color);
    if (!foreground || foreground.a === 0) continue;
    const backgrounds = backgroundOf(node);
    if (!backgrounds || backgrounds.length === 0) {
      contrastUnresolved += 1;
      continue;
    }
    const size = Number.parseFloat(style.fontSize);
    const weight = Number(style.fontWeight) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const threshold = large ? 3 : 4.5;
    let worst = null;
    for (const background of backgrounds) {
      const color = foreground.a < 1 ? over(foreground, background) : foreground;
      const lighter = Math.max(luminance(color), luminance(background));
      const darker = Math.min(luminance(color), luminance(background));
      const ratio = (lighter + 0.05) / (darker + 0.05);
      if (worst === null || ratio < worst.ratio) worst = { ratio, color, background };
    }
    contrastChecked += 1;
    // Exact: a pair at 4.4999:1 fails. The stored ratio is floored, so a failure can never
    // print as a value that reads like a pass.
    if (worst.ratio >= threshold) continue;
    const key =
      format(worst.color) +
      '|' +
      format(worst.background) +
      '|' +
      labelOf(node) +
      '|' +
      state;
    if (seen.has(key)) continue;
    seen.add(key);
    contrast.push({
      label: labelOf(node),
      text: ownText,
      color: format(worst.color),
      background: format(worst.background),
      ratio: Math.floor(worst.ratio * 100) / 100,
      threshold,
      state,
    });
  }
  // The colour maths has one owner: the indicator pass reuses these functions rather than
  // re-deriving luminance and compositing a second time.
  window.__a11yColor = { parseColor, luminance, over, format, colorsIn, backgroundOf, labelOf };
  return {
    surface,
    width,
    lang: document.documentElement.lang,
    title: document.title,
    mains: document.querySelectorAll('main, [role="main"]').length,
    headings,
    images,
    controls,
    duplicateIds,
    brokenReferences,
    hiddenFocusable,
    contrast,
    contrastChecked,
    contrastUnresolved,
  };
})()`

async function waitFor(
  cdp: { evaluate: <T = unknown>(expression: string) => Promise<T> },
  expression: string,
): Promise<void> {
  for (let attempt = 0; attempt < 240; attempt += 1) {
    if (await cdp.evaluate<boolean>(expression)) return
    await new Promise((resolve) => setTimeout(resolve, 25))
  }
  throw new Error(`a11y page never became ready: ${expression}`)
}

async function collect(
  cdp: {
    evaluate: <T = unknown>(expression: string) => Promise<T>
    send: (method: string, params?: Record<string, unknown>) => Promise<unknown>
  },
  surface: string,
  width: number,
): Promise<A11ySnapshot> {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height: MEASURE_HEIGHT,
    deviceScaleFactor: 1,
    mobile: false,
  })
  return cdp.evaluate<A11ySnapshot>(`window.__a11ySurface = ${JSON.stringify(surface)}; ${COLLECT}`)
}

/** The control states the gate forces on every visible control, in order. */
const CONTROL_STATES = ['hover', 'active', 'focus-visible'] as const

const PSEUDO_CLASS: Record<(typeof CONTROL_STATES)[number], string> = {
  hover: 'hover',
  active: 'active',
  'focus-visible': 'focus-visible',
}

/**
 * Every control the gate can reach, tagged with a stable marker for re-reading.
 *
 * SVG controls count: the map's building marks are `<g role="button" tabindex="0">`, so an
 * HTMLElement-only test would skip the most-used control in the game.
 */
const TAG_CONTROLS = `(() => {
  const selector = ${JSON.stringify(FOCUSABLE_SELECTOR)};
  const native = new Set(['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY']);
  const nodes = [...document.querySelectorAll(selector)].filter((node) => {
    if (!(node instanceof Element)) return false;
    if (node.hasAttribute('disabled') || node.getAttribute('aria-disabled') === 'true') return false;
    const tabindex = node.getAttribute('tabindex');
    if (!native.has(node.tagName) && node.getAttribute('role') === null) {
      if (tabindex === null || Number(tabindex) < 0) return false;
    }
    if (node.closest('[aria-hidden="true"]')) return false;
    // A closed disclosure keeps its content out of the tab order on purpose.
    const closed = node.closest('details:not([open])');
    if (closed && !(node.tagName === 'SUMMARY' && node.parentElement === closed)) return false;
    const style = getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
  nodes.forEach((node, index) => node.setAttribute('data-a11y-control', String(index)));
  return nodes.length;
})()`

/**
 * The focus indicator a control paints, measured as a non-text component (WCAG 1.4.11):
 * the outline, border colour or box-shadow it gains or changes in the forced focus state,
 * read against the painted background immediately behind the control. Threshold is 3:1.
 *
 * A control with no outline, no changed border and no changed shadow contributes no reading
 * and is counted as `unmeasured` rather than assumed safe; the closure record says which
 * indicators the rule cannot see (an SVG stroke or fill cue on a chart mark).
 */
const INDICATOR = `(() => {
  const palette = window.__a11yColor;
  const node = document.querySelector(window.__a11yControl || '');
  if (!palette || !node) return { checked: 0, unmeasured: 0, findings: [] };
  const style = getComputedStyle(node);
  const rest =
    (window.__a11yRest || {})[node.getAttribute('data-a11y-control') || ''] || {};
  const behind = palette.backgroundOf(node.parentElement || node);
  const read = [];
  const outlineWidth = Number.parseFloat(style.outlineWidth) || 0;
  if (outlineWidth > 0 && style.outlineStyle !== 'none') {
    read.push({ role: 'outline', colour: palette.parseColor(style.outlineColor) });
  }
  if (style.boxShadow && style.boxShadow !== 'none' && style.boxShadow !== rest.boxShadow) {
    for (const colour of palette.colorsIn(style.boxShadow)) {
      read.push({ role: 'box-shadow', colour });
    }
  }
  const borderWidth = Number.parseFloat(style.borderTopWidth) || 0;
  if (borderWidth > 0 && style.borderTopColor !== rest.borderTopColor) {
    read.push({ role: 'border', colour: palette.parseColor(style.borderTopColor) });
  }
  // An SVG control signals focus by repainting its stroke, not by painting a ring. Only edge
  // cues count, here and on HTML controls: a changed fill or background is the control's own
  // surface, and measuring it would fail every button that highlights on focus.
  if (node instanceof SVGElement) {
    const before = rest.svg || [];
    [node, ...node.querySelectorAll('*')].forEach((part, index) => {
      const was = before[index];
      if (!was) return;
      const now = getComputedStyle(part);
      if (now.stroke !== was.stroke && now.stroke !== 'none') {
        read.push({ role: 'stroke', colour: palette.parseColor(now.stroke) });
      }
    });
  }
  // One colour repeated across children is one cue, not one reading per child.
  const entries = [];
  const seenCue = new Set();
  for (const entry of read) {
    if (!entry.colour) continue;
    const key = entry.role + '|' + palette.format(entry.colour);
    if (seenCue.has(key)) continue;
    seenCue.add(key);
    entries.push(entry);
  }
  const findings = [];
  let checked = 0;
  let unmeasured = 0;
  for (const entry of entries) {
    if (!entry.colour || !behind || behind.length === 0) {
      unmeasured += 1;
      findings.push({
        label: palette.labelOf(node),
        text: 'no painted background behind the cue',
        color: entry.colour ? palette.format(entry.colour) : 'none',
        background: 'none',
        ratio: 0,
        threshold: 0,
        state: 'focus-indicator',
        kind: 'unread-indicator',
      });
      continue;
    }
    let worst = null;
    for (const surface of behind) {
      const ring = entry.colour.a < 1 ? palette.over(entry.colour, surface) : entry.colour;
      const lighter = Math.max(palette.luminance(ring), palette.luminance(surface));
      const darker = Math.min(palette.luminance(ring), palette.luminance(surface));
      const ratio = (lighter + 0.05) / (darker + 0.05);
      if (worst === null || ratio < worst.ratio) worst = { ratio, ring, surface };
    }
    checked += 1;
    if (worst.ratio >= 3) continue;
    findings.push({
      label: palette.labelOf(node),
      text: entry.role,
      color: palette.format(worst.ring),
      background: palette.format(worst.surface),
      ratio: Math.floor(worst.ratio * 100) / 100,
      threshold: 3,
      state: 'focus-indicator',
      kind: 'indicator',
    });
  }
  if (entries.length === 0) {
    unmeasured += 1;
    findings.push({
      label: palette.labelOf(node),
      text: 'no outline, border, shadow or stroke changes on focus',
      color: 'none',
      background: 'none',
      ratio: 0,
      threshold: 0,
      state: 'focus-indicator',
      kind: 'unread-indicator',
    });
  }
  return { checked, unmeasured, findings };
})()`

type CdpChannel = {
  evaluate: <T = unknown>(expression: string) => Promise<T>
  send: <T = unknown>(method: string, params?: Record<string, unknown>) => Promise<T>
}

/** Every element a Tab keypress can land on inside the walk's scope. */
const TAB_STOPS = `(() => {
  for (const stale of document.querySelectorAll('[data-a11y-tab]')) {
    stale.removeAttribute('data-a11y-tab');
  }
  const root = document.querySelector(window.__a11yScope || 'body') || document.body;
  const selector = ${JSON.stringify(FOCUSABLE_SELECTOR)};
  const nodes = [...root.querySelectorAll(selector)].filter((node) => {
    if (node.hasAttribute('disabled') || node.getAttribute('aria-disabled') === 'true') return false;
    const tabindex = node.getAttribute('tabindex');
    if (tabindex !== null && Number(tabindex) < 0) return false;
    if (tabindex === null && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(node.tagName)) {
      return false;
    }
    if (node.closest('[aria-hidden="true"]')) return false;
    // A closed disclosure keeps its content out of the tab order on purpose; its own
    // summary is the control, so only the content is skipped.
    const closed = node.closest('details:not([open])');
    if (closed && !(node.tagName === 'SUMMARY' && node.parentElement === closed)) return false;
    const style = getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
  const order = nodes
    .map((node, index) => ({
      node,
      index,
      rank: Number(node.getAttribute('tabindex')) > 0
        ? Number(node.getAttribute('tabindex'))
        : Number.MAX_SAFE_INTEGER,
    }))
    .sort((left, right) => (left.rank === right.rank ? left.index - right.index : left.rank - right.rank));
  order.forEach((entry, position) => entry.node.setAttribute('data-a11y-tab', String(position)));
  window.__a11yTabLabels = order.map((entry) => {
    const text = (entry.node.getAttribute('aria-label') || entry.node.textContent || '')
      .replace(/\\s+/g, ' ')
      .trim();
    return entry.node.tagName.toLowerCase() + (text ? ' "' + text.slice(0, 40) + '"' : '');
  });
  return nodes.length;
})()`

/** What the browser made the active element after one Tab. */
const ACTIVE_STOP = `(() => {
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return null;
  const rect = el.getBoundingClientRect();
  const style = getComputedStyle(el);
  const text = (el.getAttribute('aria-label') || el.textContent || '').replace(/\\s+/g, ' ').trim();
  return {
    tab: el.getAttribute('data-a11y-tab'),
    label: el.tagName.toLowerCase() + (text ? ' "' + text.slice(0, 40) + '"' : ''),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    top: Math.round(rect.top),
    right: Math.round(rect.right),
    bottom: Math.round(rect.bottom),
    left: Math.round(rect.left),
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    visible: style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0,
    hidden: Boolean(el.closest('[aria-hidden="true"]')),
    inDialog: Boolean(el.closest('.dialog-panel')),
  };
})()`

interface FocusStop {
  tab: string | null
  label: string
  width: number
  height: number
  top: number
  right: number
  bottom: number
  left: number
  viewportWidth: number
  viewportHeight: number
  visible: boolean
  hidden: boolean
  inDialog: boolean
}

/** One Tab stop, as the activation walk reads it. */
interface StopInfo {
  tag: string
  name: string
  kind: 'select' | 'toggle' | 'text' | 'other'
  /** Already in the state it sets: a pressed toggle, the current tab, the chosen row. */
  on: boolean
}

const STOP_INFO = `(() => {
  const el = document.activeElement
  if (!el || el === document.body) return null
  const name =
    el.getAttribute('aria-label') ||
    (el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40)
  return {
    tag: el.tagName.toLowerCase(),
    name,
    kind: el.matches('select')
      ? 'select'
      : el.matches('input[type="checkbox"], input[type="radio"]')
        ? 'toggle'
        : el.matches('input, textarea')
          ? 'text'
          : 'other',
    on:
      el.getAttribute('aria-pressed') === 'true' ||
      el.getAttribute('aria-selected') === 'true' ||
      el.hasAttribute('aria-current'),
  }
})()`

/**
 * What a press could change: the DOM, the pressed/selected/current state, the dialogs, the
 * storage a save writes, and where the focus went. A stop that changes none of these did
 * nothing a player could see.
 */
const ACTIVATION_SIGNATURE = `(() => {
  const el = document.activeElement
  return [
    document.body.innerHTML.length,
    document.querySelectorAll(
      '[role="dialog"], .dialog-panel, .place-card, .map-place-card, .sheet, .wild-card',
    ).length,
    [...document.querySelectorAll('[aria-pressed], [aria-selected], [aria-current]')]
      .map((node) =>
        ['aria-pressed', 'aria-selected', 'aria-current']
          .map((name) => name + '=' + (node.getAttribute(name) || ''))
          .join(';'),
      )
      .join('|'),
    localStorage.length,
    el ? (el.getAttribute('aria-label') || el.textContent || '').slice(0, 24) : '',
  ].join('|')
})()`

async function pressKey(
  cdp: CdpChannel,
  key: string,
  code: string,
  virtualKeyCode: number,
): Promise<void> {
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'rawKeyDown',
    windowsVirtualKeyCode: virtualKeyCode,
    nativeVirtualKeyCode: virtualKeyCode,
    key,
    code,
  })
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    windowsVirtualKeyCode: virtualKeyCode,
    nativeVirtualKeyCode: virtualKeyCode,
    key,
    code,
  })
}

/**
 * Every Tab stop must do something when it is activated.
 *
 * The walk presses Tab, then Enter, then Space, and compares what the page shows before and
 * after. A field is typed into and a select is stepped instead, because that is how a player
 * uses them. A stop that is already in the state it sets — a pressed toggle, the current tab,
 * the chosen row — is not asked to change anything. The surface is put back after each press,
 * so one stop cannot spoil the reading of the next.
 */
async function activationProblems(
  cdp: CdpChannel,
  surface: string,
  width: number,
  stage: () => Promise<void>,
): Promise<{ problems: string[]; stops: number }> {
  const problems: string[] = []
  const seen = new Set<string>()
  let stops = 0
  let skipped = 0
  await stage()
  await cdp.evaluate<void>('document.body.focus()')
  for (let step = 0; step < 60; step += 1) {
    await pressTab(cdp)
    const info = await cdp.evaluate<StopInfo | null>(STOP_INFO)
    if (!info) break
    const id = `${info.tag}:${info.name}`
    if (seen.has(id)) {
      skipped += 1
      if (skipped > seen.size) break
      continue
    }
    skipped = 0
    seen.add(id)
    stops += 1
    if (info.kind !== 'other' || info.on) continue
    const before = await cdp.evaluate<string>(ACTIVATION_SIGNATURE)
    await pressKey(cdp, 'Enter', 'Enter', 13)
    await new Promise((resolve) => setTimeout(resolve, 120))
    let after = await cdp.evaluate<string>(ACTIVATION_SIGNATURE)
    if (after === before) {
      await pressKey(cdp, ' ', 'Space', 32)
      await new Promise((resolve) => setTimeout(resolve, 120))
      after = await cdp.evaluate<string>(ACTIVATION_SIGNATURE)
    }
    if (after === before) {
      problems.push(
        `${surface} at ${width}: the Tab stop "${info.name}" does nothing when it is activated`,
      )
    }
    await stage()
    await cdp.evaluate<void>('document.body.focus()')
  }
  return { problems, stops }
}

async function pressTab(cdp: CdpChannel): Promise<void> {
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'rawKeyDown',
    windowsVirtualKeyCode: 9,
    nativeVirtualKeyCode: 9,
    key: 'Tab',
    code: 'Tab',
  })
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    windowsVirtualKeyCode: 9,
    nativeVirtualKeyCode: 9,
    key: 'Tab',
    code: 'Tab',
  })
}

/**
 * Walk the real Tab order of one surface.
 *
 * The browser moves focus, not a synthetic event: each stop is whatever
 * `document.activeElement` became. A stop must be visible, non-zero-sized, inside the
 * viewport and, in a dialog, inside the dialog; the walk must reach every tabbable control
 * in document order. A dialog must also wrap back into itself rather than releasing focus
 * to the page behind it.
 *
 * A trap on a page surface cannot be told apart from Chrome's in-page wrap in a headless
 * session — both make the last control's next Tab land on the first — so the page walk
 * asserts reachability and order and does not claim a trap it cannot observe. Dialogs are
 * the case where confinement is the required behaviour, and there it is asserted.
 */
async function walkFocusOrder(
  cdp: CdpChannel,
  surface: string,
  width: number,
  modal: boolean,
): Promise<{ problems: string[]; stops: number }> {
  const where = `focus order: ${surface} at ${width}`
  const problems: string[] = []
  await cdp.evaluate<void>(
    `window.__a11yScope = ${JSON.stringify(modal ? '.dialog-panel' : 'body')}`,
  )
  // Start where a keyboard user starts: the top of the document, or the dialog's own first
  // control. Blurring alone leaves Chrome's sequential starting point where it was.
  await cdp.evaluate<void>(
    modal
      ? `(() => {
          const panel = document.querySelector('.dialog-panel');
          const first = panel?.querySelector('[data-autofocus]') || panel?.querySelector('a[href], button, input, select, textarea, [tabindex]');
          if (first) first.focus();
        })()`
      : `(() => {
          document.body.tabIndex = -1;
          document.body.focus();
        })()`,
  )
  const expected = await cdp.evaluate<number>(TAB_STOPS)
  if (expected === 0) {
    return { problems: [`${where}: the surface has no tabbable control`], stops: 0 }
  }

  const seen: FocusStop[] = []
  let circular = false

  const record = (stop: FocusStop): void => {
    const position = seen.length + 1
    if (!stop.visible) {
      problems.push(
        `${where}: stop ${position} ${stop.label} is not visible (${stop.width}×${stop.height})`,
      )
    }
    if (stop.hidden) problems.push(`${where}: stop ${position} ${stop.label} is inside aria-hidden`)
    // Off-screen means no part of the control is on screen. A control larger than the window
    // (the map's fog-mark target is a click-catcher over the chart, cropped by the frame) is
    // fully within reach — it is what the player is looking at — so an overhang alone is not
    // a finding. A control placed at `left: -9999px`, or below the fold, still reads here.
    const visibleWidth = Math.min(stop.right, stop.viewportWidth) - Math.max(stop.left, 0)
    const visibleHeight = Math.min(stop.bottom, stop.viewportHeight) - Math.max(stop.top, 0)
    if (visibleWidth <= 0 || visibleHeight <= 0) {
      problems.push(
        `${where}: stop ${position} ${stop.label} is outside the viewport ` +
          `(${stop.left},${stop.top}–${stop.right},${stop.bottom} in ` +
          `${stop.viewportWidth}×${stop.viewportHeight})`,
      )
    }
    if (modal && !stop.inDialog) {
      problems.push(`${where}: stop ${position} ${stop.label} left the dialog`)
    }
    if (stop.tab === null) {
      problems.push(`${where}: stop ${position} ${stop.label} is not in the tab order`)
    }
    seen.push(stop)
  }

  // A dialog already has its first control focused; that control is the first stop, not the
  // one after it. A page surface starts from the top of the document, so it tabs first.
  if (modal) {
    const first = await cdp.evaluate<FocusStop | null>(ACTIVE_STOP)
    if (first) record(first)
  }
  for (let step = seen.length; step < expected + 1; step += 1) {
    await pressTab(cdp)
    const stop = await cdp.evaluate<FocusStop | null>(ACTIVE_STOP)
    if (!stop) break
    if (stop.tab !== null && seen[0]?.tab === stop.tab) {
      circular = true
      break
    }
    record(stop)
  }

  if (modal && !circular) {
    problems.push(`${where}: focus left the dialog after ${seen.length} stops instead of wrapping`)
  }

  const reached = new Set(seen.map((stop) => stop.tab).filter((tab) => tab !== null))
  if (reached.size !== expected) {
    const missing = await cdp.evaluate<string[]>(
      `(() => {
        const labels = window.__a11yTabLabels || [];
        const visited = new Set(${JSON.stringify([...reached])});
        return labels.filter((_, index) => !visited.has(String(index)));
      })()`,
    )
    problems.push(
      `${where}: ${reached.size} of ${expected} tabbable controls are reachable ` +
        `(not reached: ${missing.join('; ')})`,
    )
  }
  const sequence = seen.map((stop) => stop.tab).filter((tab): tab is string => tab !== null)
  for (let index = 0; index < Math.min(sequence.length, expected); index += 1) {
    if (sequence[index] === String(index)) continue
    const stop = seen[index]
    problems.push(
      `${where}: Tab order is not document order — stop ${index + 1} is ` +
        `${stop?.label ?? '(unknown)'} but tab position ${index} belongs to another control`,
    )
    break
  }
  await cdp.evaluate<void>(
    'document.activeElement?.blur?.(); document.body.removeAttribute("tabindex")',
  )
  return { problems, stops: seen.length }
}

/**
 * Open the market sheet the way a player does: choose a building in the quarter, then
 * press its trade action. The click is a real DOM click on the rendered control.
 */
async function openMarketSheet(cdp: CdpChannel): Promise<void> {
  await cdp.evaluate<void>(
    `window.__measureScreen?.('map').then(() => {
      if (window.__measureReady !== true) throw new Error('screen did not signal ready')
    })`,
  )
  const buildings = await cdp.evaluate<number>(
    'document.querySelectorAll(".map-building-group").length',
  )
  if (buildings === 0) throw new Error('a11y: the quarter has no building to open the market from')
  for (let index = 0; index < buildings; index += 1) {
    await cdp.evaluate<void>(
      `document.querySelectorAll('.map-building-group')[${index}]` +
        `.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }))`,
    )
    await new Promise((resolve) => setTimeout(resolve, 120))
    const traded = await cdp.evaluate<boolean>(`(() => {
      const trade = [...document.querySelectorAll('.dialog-panel button')]
        .find((node) => (node.textContent || '').trim() === 'Trade at the market')
      if (!trade) return false
      trade.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }))
      return true
    })()`)
    if (traded) {
      await waitFor(cdp, 'Boolean(document.querySelector("#market-title"))')
      return
    }
    // No market behind this door: close the card and try the next building.
    await cdp.evaluate<void>(
      `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`,
    )
    await new Promise((resolve) => setTimeout(resolve, 80))
  }
  throw new Error('a11y: no building in the quarter opens the market sheet')
}

/**
 * Re-read text contrast with `:hover`, `:active` and `:focus-visible` forced on each visible
 * control, and read each control's focus indicator in the focused state.
 *
 * The marker is set on the control and the colour pass is limited to its subtree, so the
 * reading is the control's own text against the background it paints in that state. Every
 * forced state is cleared before the next one, so no two states leak into one reading.
 */
async function collectControlStates(
  cdp: CdpChannel,
  surface: string,
): Promise<{
  findings: ContrastFinding[]
  checked: number
  controls: number
  indicatorChecked: number
  indicatorUnmeasured: number
}> {
  const count = await cdp.evaluate<number>(TAG_CONTROLS)
  if (count === 0) {
    return { findings: [], checked: 0, controls: 0, indicatorChecked: 0, indicatorUnmeasured: 0 }
  }
  // Resting signature per control, keyed by its own marker, so the indicator pass reads
  // only what focus changed and cannot read a neighbour's resting colour by position.
  await cdp.evaluate<void>(
    `window.__a11yRest = Object.fromEntries(
      [...document.querySelectorAll('[data-a11y-control]')].map((node) => {
        const style = getComputedStyle(node);
        return [
          node.getAttribute('data-a11y-control'),
          {
            outlineColor: style.outlineColor,
            outlineWidth: style.outlineWidth,
            boxShadow: style.boxShadow,
            borderTopColor: style.borderTopColor,
            svg:
              node instanceof SVGElement
                ? [node, ...node.querySelectorAll('*')].map((part) => {
                    const child = getComputedStyle(part);
                    return { fill: child.fill, stroke: child.stroke, strokeWidth: child.strokeWidth };
                  })
                : null,
          },
        ];
      }),
    )`,
  )

  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  // A forced state must be read once it has settled. A 0.14 s border or colour
  // transition is motion, not a colour; reading it mid-flight reports a value the player
  // never sees. Transitions are frozen for the sweep and removed with the markers.
  await cdp.evaluate<void>(`(() => {
    const style = document.createElement('style')
    style.id = 'a11y-settled'
    style.textContent =
      '[data-a11y-control], [data-a11y-control] * { transition: none !important; animation: none !important; }'
    document.head.appendChild(style)
  })()`)
  const { root } = await cdp.send<{ root: { nodeId: number } }>('DOM.getDocument', {
    depth: -1,
    pierce: true,
  })
  const { nodeIds } = await cdp.send<{ nodeIds: number[] }>('DOM.querySelectorAll', {
    nodeId: root.nodeId,
    selector: '[data-a11y-control]',
  })

  const findings: ContrastFinding[] = []
  let checked = 0
  let indicatorChecked = 0
  let indicatorUnmeasured = 0
  try {
    for (const state of CONTROL_STATES) {
      const pseudo = PSEUDO_CLASS[state]
      for (let index = 0; index < nodeIds.length && index < count; index += 1) {
        const marker = `[data-a11y-control="${index}"]`
        await cdp.send('CSS.forcePseudoState', {
          nodeId: nodeIds[index],
          forcedPseudoClasses: [pseudo],
        })
        // One frame so the forced declaration reaches getComputedStyle, then read.
        await cdp.evaluate<void>(
          'new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))',
        )
        const snapshot = await cdp.evaluate<A11ySnapshot>(
          `window.__a11ySurface = ${JSON.stringify(surface)}; ` +
            `window.__a11yState = ${JSON.stringify(state)}; ` +
            `window.__a11yControl = ${JSON.stringify(marker)}; ${COLLECT}`,
        )
        checked += snapshot.contrastChecked
        findings.push(...snapshot.contrast)
        if (state === 'focus-visible') {
          const indicator = await cdp.evaluate<{
            checked: number
            unmeasured: number
            findings: ContrastFinding[]
          }>(`window.__a11yControlIndex = ${index}; ${INDICATOR}`)
          indicatorChecked += indicator.checked
          indicatorUnmeasured += indicator.unmeasured
          findings.push(...indicator.findings)
        }
        await cdp.send('CSS.forcePseudoState', { nodeId: nodeIds[index], forcedPseudoClasses: [] })
      }
    }
  } finally {
    await cdp.evaluate<void>(`
      window.__a11yState = 'rest';
      window.__a11yControl = null;
      document.getElementById('a11y-settled')?.remove();
      for (const node of document.querySelectorAll('[data-a11y-control]')) {
        node.removeAttribute('data-a11y-control');
      }
    `)
  }
  // A control whose state paints the same colours contributes no distinct reading twice.
  const unique = new Map<string, ContrastFinding>()
  for (const finding of findings) {
    unique.set(`${finding.label}|${finding.state}|${finding.color}|${finding.background}`, finding)
  }
  return {
    findings: [...unique.values()],
    checked,
    controls: count,
    indicatorChecked,
    indicatorUnmeasured,
  }
}

interface SurfaceTally {
  surfaces: number
  controls: number
  images: number
  checked: number
  unresolved: number
  interactionChecked: number
  interactionControls: number
  indicatorChecked: number
  indicatorUnmeasured: number
  focusStops: number
  /** Tab stops whose activation was pressed and read. */
  activationStops: number
}

/**
 * Every reading of one surface, in one place.
 *
 * The four surface kinds (the title screen, a gameplay screen, and the two dialogs) differ only
 * in how they are opened and whether focus is confined, so they run through one function: a
 * rule added here cannot reach three surfaces and silently miss the fourth.
 */
async function forceRegion(cdp: CdpChannel, region: string): Promise<void> {
  await cdp.evaluate<void>(`document.documentElement.dataset.region = ${JSON.stringify(region)}`)
}

/** The tokens that must differ between regions; a copy-paste palette would show here. */
async function themeSignature(cdp: CdpChannel): Promise<string> {
  return cdp.evaluate<string>(`(() => {
    const style = getComputedStyle(document.documentElement)
    return ['--bronze', '--bronze-bright', '--gold', '--lapis', '--reading-accent', '--surface-chart']
      .map((name) => style.getPropertyValue(name).trim())
      .join('|')
  })()`)
}

/** Every gameplay surface in one region's light, on a fresh deterministic page. */
async function measureRegion(
  cdp: CdpChannel,
  base: string,
  width: number,
  region: string,
  add: (one: SurfaceTally) => void,
  problems: string[],
): Promise<string> {
  await cdp.send('Page.navigate', { url: `${base}/measure.html?screen=map&a11y=1` })
  await waitFor(cdp, 'window.__measureReady === true')
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height: MEASURE_HEIGHT,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await forceRegion(cdp, region)
  const signature = await themeSignature(cdp)

  for (const screen of MEASURE_SCREENS) {
    await cdp.evaluate<void>(
      `window.__measureScreen?.(${JSON.stringify(screen)}).then(() => {
        if (window.__measureReady !== true) throw new Error('screen did not signal ready')
      })`,
    )
    await forceRegion(cdp, region)
    await new Promise((resolve) => setTimeout(resolve, 40))
    add(
      await measureSurface(cdp, { surface: `${screen}@${region}`, width, modal: false }, problems),
    )
  }

  // The modal reading layer. The place card opens over the chart as a dialog, so a player
  // can be inside it when the gate runs; its text and its focus cues are read by the same
  // two rules rather than assumed to inherit the surface behind it.
  await cdp.evaluate<void>(
    `window.__measureScreen?.('map', 'dest.ugarit').then(() => {
      if (window.__measureReady !== true) throw new Error('screen did not signal ready')
    })`,
  )
  await waitFor(cdp, "Boolean(document.querySelector('.dialog-panel'))")
  await forceRegion(cdp, region)
  add(
    await measureSurface(
      cdp,
      { surface: `map-place-card@${region}`, width, modal: true },
      problems,
    ),
  )

  // The market sheet, opened by a real click on the trade action of a building card.
  await openMarketSheet(cdp)
  await forceRegion(cdp, region)
  add(await measureSurface(cdp, { surface: `map-market@${region}`, width, modal: true }, problems))

  // The world chart is not the quarter: it draws its own marks, labels and controls, so
  // it is measured rather than assumed to inherit the quarter's readings.
  await cdp.evaluate<void>(
    `window.__measureScreen?.('map', '', 'world').then(() => {
      if (window.__measureReady !== true) throw new Error('screen did not signal ready')
    })`,
  )
  await forceRegion(cdp, region)
  add(await measureSurface(cdp, { surface: `map-world@${region}`, width, modal: false }, problems))

  // Marking a point in the fog is what puts `.map-mark-target` in the DOM. Its cue is a
  // stroke on an SVG rect, so the state pass has to be pointed at it explicitly.
  await cdp.evaluate<void>(`(() => {
    const onFoot = [...document.querySelectorAll('.map-mark-tools .map-tool')].find(
      (button) => (button.textContent ?? '').trim().toLowerCase() === 'on foot',
    )
    onFoot?.click()
  })()`)
  await waitFor(cdp, "Boolean(document.querySelector('.map-mark-target'))")
  await forceRegion(cdp, region)
  add(
    await measureSurface(
      cdp,
      { surface: `map-world-mark@${region}`, width, modal: false },
      problems,
    ),
  )

  // The People Record tab is the same screen's other view, opened by pressing its real
  // tab, so the contract control it carries ("Set it down") is measured like any other.
  await cdp.evaluate<void>(
    `window.__measureExtra?.('people-record').then(() => {
      if (window.__measureReady !== true) throw new Error('screen did not signal ready')
    })`,
  )
  await cdp.evaluate<void>(`(() => {
    const tab = [...document.querySelectorAll('.tabs button')].find(
      (button) => (button.textContent ?? '').trim() === 'Record',
    )
    if (!tab) throw new Error('a11y: the People screen has no Record tab')
    tab.click()
  })()`)
  await forceRegion(cdp, region)
  // The tab must carry the control the playtest named, or the measurement proves nothing.
  const recordControls = await cdp.evaluate<string[]>(
    `[...document.querySelectorAll('button')].map((node) => (node.textContent ?? '').trim())`,
  )
  if (!recordControls.includes('Set it down')) {
    problems.push(`people-record@${region}: the contract control is missing`)
  }
  add(
    await measureSurface(
      cdp,
      { surface: `people-record@${region}`, width, modal: false },
      problems,
    ),
  )

  // The Roads booking panel with a place held for today, so its boarding control
  // ("Join the caravan" / "Board the boat") is read rather than assumed.
  await cdp.evaluate<void>(
    `window.__measureExtra?.('roads-booked').then(() => {
      if (window.__measureReady !== true) throw new Error('screen did not signal ready')
    })`,
  )
  await forceRegion(cdp, region)
  // The panel must carry the boarding control itself, not only a held-place note.
  const boardControls = await cdp.evaluate<string[]>(
    `[...document.querySelectorAll('button')].map((node) => (node.textContent ?? '').trim())`,
  )
  if (!boardControls.includes('Join the caravan') && !boardControls.includes('Board the boat')) {
    problems.push(`roads-booked@${region}: the boarding control is missing`)
  }
  add(
    await measureSurface(cdp, { surface: `roads-booked@${region}`, width, modal: false }, problems),
  )

  return signature
}

async function measureSurface(
  cdp: CdpChannel,
  where: { surface: string; width: number; modal: boolean },
  problems: string[],
): Promise<SurfaceTally> {
  const snapshot = await collect(cdp, where.surface, where.width)
  problems.push(...accessibilityProblems(snapshot))
  const pointer = await cdp.evaluate<string[]>(POINTER_POLICY)
  for (const problem of pointer) problems.push(`${where.surface} at ${where.width}: ${problem}`)
  const states = await collectControlStates(cdp, where.surface)
  problems.push(...contrastProblems({ ...snapshot, contrast: states.findings }))
  const focus = await walkFocusOrder(cdp, where.surface, where.width, where.modal)
  problems.push(...focus.problems)
  return {
    surfaces: 1,
    controls: snapshot.controls.filter((control) => !control.hidden).length,
    images: snapshot.images.filter((image) => !image.hidden).length,
    checked: snapshot.contrastChecked,
    unresolved: snapshot.contrastUnresolved,
    interactionChecked: states.checked,
    interactionControls: states.controls,
    indicatorChecked: states.indicatorChecked,
    indicatorUnmeasured: states.indicatorUnmeasured,
    focusStops: focus.stops,
    activationStops: 0,
  }
}

/**
 * Where the sweep spends its wall clock. `--timing` writes one line per section to stderr; the
 * gate's own output is unchanged, so a slow run can be read without changing what it reports.
 */
const timing = process.argv.includes('--timing')
const clock = (): number => Number(process.hrtime.bigint()) / 1e6
function lap(label: string, since: number): number {
  const now = clock()
  if (timing) process.stderr.write(`ui:a11y ${label} ${(now - since).toFixed(0)}ms\n`)
  return now
}

/**
 * One lane of one width. The four region walks are independent pages and rules, so they are
 * measured in parallel: `--timing` reads about 48s for each region at 1280 on the reference
 * host, and four of them one after another is the whole cost of the sweep. Lane 0 also walks
 * the fixed surfaces (title, the two failure panels and the activation pass), which belong to
 * no region.
 */
async function measureWidth(
  width: number,
  lane = 0,
  lanes = 1,
): Promise<{
  tally: SurfaceTally
  problems: string[]
  lane: number
  regions: string[]
  signatures: Map<string, string>
}> {
  const problems: string[] = []
  const tally: SurfaceTally = {
    surfaces: 0,
    controls: 0,
    images: 0,
    checked: 0,
    unresolved: 0,
    interactionChecked: 0,
    interactionControls: 0,
    indicatorChecked: 0,
    indicatorUnmeasured: 0,
    focusStops: 0,
    activationStops: 0,
  }
  const add = (one: SurfaceTally): void => {
    for (const key of Object.keys(one) as (keyof SurfaceTally)[]) tally[key] += one[key]
  }
  const regions = REGION_THEMES.filter((_, index) => index % lanes === lane).map(
    (theme) => theme.id,
  )
  const signatures = new Map<string, string>()
  await withBrowser(async (cdp, base) => {
    let at = clock()
    at = lap(`browser ${width} ready`, at)
    await cdp.send('Page.enable')
    await cdp.send('Runtime.enable')

    if (lane === 0) {
      // The title screen is part of the shipped UI, so the gate begins there before the
      // deterministic measure page switches to each gameplay screen.
      await cdp.send('Page.navigate', { url: `${base}/` })
      await waitFor(cdp, 'Boolean(document.querySelector(".menu"))')
      add(await measureSurface(cdp, { surface: 'title', width, modal: false }, problems))
      at = lap(`title ${width}`, at)
    }

    // Every gameplay surface is read in each region's light. The title and the two failure
    // panels carry no region, so they stay single reads on the lane that walks the fixed set.
    for (const region of regions) {
      signatures.set(region, await measureRegion(cdp, base, width, region, add, problems))
      at = lap(`region ${region} ${width}`, at)
    }

    // The two failure panels are shipped UI. A render fault is drawn by the real boundary
    // around a surface that throws; a content-load fault is drawn by the real App with the
    // failure recorded. Both are measured like any other screen, so their heading, alert
    // role, contrast and Reload focus cue are read rather than assumed.
    for (const [mode, surface] of (lane === 0
      ? [
          ['render', 'crash-render'],
          ['content', 'crash-content'],
        ]
      : []) as readonly (readonly [string, string])[]) {
      await cdp.send('Page.navigate', {
        url: `${base}/measure.html?failure=${mode}&a11y=1`,
      })
      await waitFor(cdp, 'window.__measureReady === true')
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height: MEASURE_HEIGHT,
        deviceScaleFactor: 1,
        mobile: false,
      })
      await new Promise((resolve) => setTimeout(resolve, 40))
      add(await measureSurface(cdp, { surface, width, modal: false }, problems))
      at = lap(`failure ${mode} ${width}`, at)
    }

    // Activation is read once, at 1280: what a press does does not change with width. A Tab
    // stop that does nothing is a dead end for a keyboard player, and no colour or focus
    // reading can see it.
    if (width === 1280 && lane === 0) {
      const titleStage = async (): Promise<void> => {
        await cdp.send('Page.navigate', { url: `${base}/` })
        await waitFor(cdp, 'Boolean(document.querySelector(".menu"))')
      }
      const title = await activationProblems(cdp, 'title', width, titleStage)
      tally.activationStops += title.stops
      problems.push(...title.problems)
      at = lap('activation title', at)

      await cdp.send('Page.navigate', { url: `${base}/measure.html?screen=map&a11y=1` })
      await waitFor(cdp, 'window.__measureReady === true')
      for (const screen of MEASURE_SCREENS) {
        const stage = async (): Promise<void> => {
          await cdp.evaluate<void>(
            `window.__measureScreen?.(${JSON.stringify(screen)}).then(() => {
              if (window.__measureReady !== true) throw new Error('screen did not signal ready')
            })`,
          )
          await new Promise((resolve) => setTimeout(resolve, 40))
        }
        const result = await activationProblems(cdp, screen, width, stage)
        tally.activationStops += result.stops
        problems.push(...result.problems)
        at = lap(`activation ${screen}`, at)
      }
    }
  })

  return { tally, problems, lane, regions, signatures }
}

/**
 * The widths to walk. Both by default; `--width 1280` walks one, so the sweep can run as
 * two gates that together cover the same surfaces and rules as the single gate.
 */
function selectedWidths(argv: readonly string[]): string[] {
  const index = argv.indexOf('--width')
  const inline = argv.find((argument) => argument.startsWith('--width='))
  const value = inline ? inline.slice('--width='.length) : index >= 0 ? argv[index + 1] : undefined
  if (value === undefined) return [...A11Y_VIEWPORTS]
  if (!(A11Y_VIEWPORTS as readonly string[]).includes(value)) {
    process.stderr.write(`ui:a11y - --width must be ${A11Y_VIEWPORTS.join(' or ')}\n`)
    process.exit(2)
  }
  return [value]
}

async function main(): Promise<void> {
  const widths = selectedWidths(process.argv.slice(2))
  const totals: SurfaceTally = {
    surfaces: 0,
    controls: 0,
    images: 0,
    checked: 0,
    unresolved: 0,
    interactionChecked: 0,
    interactionControls: 0,
    indicatorChecked: 0,
    indicatorUnmeasured: 0,
    focusStops: 0,
    activationStops: 0,
  }
  // A browser per width and lane, measured together. The readings are independent: each page
  // opens its own surfaces and the rules never share state, so the totals are the same as the
  // serial walk. Lanes split the four region walks even when a shard walks one width. Each run
  // keeps its own findings, so the output order is fixed and a finding always carries its
  // width. The expected count per lane keeps a dropped or short-circuited run from passing.
  // One lane by default: the four regions in one page, as before. `A11Y_LANES=4` splits them
  // across browsers, which measured 293s against 260s on the reference host and produced one
  // activation finding that the serial walk does not, so the serial walk stays the gate.
  const LANES = Math.min(REGION_THEMES.length, Math.max(1, Number(process.env.A11Y_LANES ?? 1)))
  const runs = await Promise.all(
    widths.flatMap((width) =>
      Array.from({ length: LANES }, (_, lane) => measureWidth(Number(width), lane, LANES)),
    ),
  )
  const problems: string[] = []
  const signaturesByWidth = new Map<string, Map<string, string>>()
  for (const [index, run] of runs.entries()) {
    const width = widths[Math.floor(index / LANES)] ?? widths[0] ?? ''
    problems.push(...run.problems)
    for (const key of Object.keys(run.tally) as (keyof SurfaceTally)[])
      totals[key] += run.tally[key]
    const gathered = signaturesByWidth.get(width) ?? new Map<string, string>()
    for (const [region, signature] of run.signatures) gathered.set(region, signature)
    signaturesByWidth.set(width, gathered)
    const expected = (run.lane === 0 ? 3 : 0) + run.regions.length * (MEASURE_SCREENS.length + 6)
    if (run.tally.surfaces !== expected) {
      problems.push(
        `at ${width} lane ${run.lane}: measured ${run.tally.surfaces} surfaces, expected ${expected}`,
      )
    }
  }

  // The four region lights must still differ. Checked once per width, after the lanes merge:
  // the readings are hashed per region, so a lane boundary cannot hide a duplicated theme.
  for (const [width, gathered] of signaturesByWidth) {
    if (gathered.size !== REGION_THEMES.length) {
      problems.push(
        `at ${width}: measured ${gathered.size} of ${REGION_THEMES.length} region themes`,
      )
      continue
    }
    if (new Set(gathered.values()).size !== REGION_THEMES.length) {
      problems.push(
        `at ${width}: the four region themes do not all differ (` +
          REGION_THEMES.map((theme) => `${theme.id}=${gathered.get(theme.id) ?? ''}`).join('; ') +
          ')',
      )
    }
  }

  for (const problem of problems)
    process.stdout.write(`ui:a11y ${problem}
`)
  process.stdout.write(
    `ui:a11y - ${totals.surfaces} surfaces at ${widths.join('/')}; ` +
      `${totals.controls} controls, ${totals.images} images, ${totals.checked} text pairs checked ` +
      `(${totals.unresolved} without a resolvable background), ${totals.interactionControls} ` +
      `controls re-read in hover, active and focus-visible (${totals.interactionChecked} state ` +
      `pairs), ${totals.indicatorChecked} focus indicators measured at 3:1 ` +
      `(${totals.indicatorUnmeasured} with no readable outline, border, shadow or SVG cue), ` +
      `${totals.focusStops} Tab stops walked, ${totals.activationStops} activated, ` +
      `${problems.length} problems
`,
  )
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1]?.endsWith('ui-a11y.ts')) {
  await main()
}
