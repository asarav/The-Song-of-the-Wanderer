/**
 * Accessibility gate over the shipped UI.
 *
 * The check runs the real app in the same Vite + headless Chrome harness as the layout
 * budgets, then reads the DOM for the title screen and every measured gameplay screen at
 * 1280 and 768. It fails on missing language/title/landmarks, unnamed controls, missing
 * image alt text, duplicate ids, broken ARIA/label references, hidden focusable content
 * and skipped heading levels. Every assertion is a DOM or page-level fact; no static
 * source pattern stands in for a rendered screen.
 *
 * Text contrast is measured twice: at rest, and again with `:hover` and then
 * `:focus-visible` forced on each visible control in turn (`CSS.forcePseudoState`), so a
 * hover or focus colour is checked rather than assumed. A control whose colour changes
 * in a forced state is re-read as text against its painted background in that state.
 *
 * Usage: `pnpm ui:a11y`
 */

import { MEASURE_HEIGHT, MEASURE_SCREENS, MEASURE_VIEWPORTS } from '../src/ui/measureScreens'
import { withBrowser } from './ui-measure'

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
  /** `text` for a text run, `indicator` for a control's focus cue. */
  kind?: 'text' | 'indicator'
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
    if (!(node instanceof HTMLElement)) return false;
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
  const controlSelector = 'button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [role="link"]';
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
    const className =
      typeof node.className === 'string'
        ? normalize(node.className).split(' ').filter(Boolean).join('.')
        : '';
    return (
      node.tagName.toLowerCase() +
      (id ? '#' + id : '') +
      (className ? '.' + className : '')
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
    if (!(node instanceof HTMLElement)) continue;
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
    const foreground = parseColor(style.color);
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
    if (worst.ratio + 0.005 >= threshold) continue;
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
      ratio: Math.round(worst.ratio * 100) / 100,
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
const CONTROL_STATES = ['hover', 'focus-visible'] as const

/** Every control the gate can reach, tagged with a stable marker for re-reading. */
const TAG_CONTROLS = `(() => {
  const selector = 'button, a[href], [role="button"], [role="link"]';
  const nodes = [...document.querySelectorAll(selector)].filter((node) => {
    if (!(node instanceof HTMLElement)) return false;
    if (node.hasAttribute('disabled') || node.getAttribute('aria-disabled') === 'true') return false;
    const style = getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
  nodes.forEach((node, index) => node.setAttribute('data-a11y-control', String(index)));
  return nodes.length;
})()`

/**
 * Re-read text contrast with `:hover` and then `:focus-visible` forced on each visible control.
 *
 * The marker is set on the control and the colour pass is limited to its subtree, so the
 * reading is the control's own text against the background it paints in that state. Every
 * forced state is cleared before the next one, so no two states leak into one reading.
 */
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
  const rest = (window.__a11yRest || [])[window.__a11yControlIndex] || {};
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
  const findings = [];
  let checked = 0;
  let unmeasured = 0;
  for (const entry of read) {
    if (!entry.colour || !behind || behind.length === 0) {
      unmeasured += 1;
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
      ratio: Math.round(worst.ratio * 100) / 100,
      threshold: 3,
      state: 'focus-indicator',
      kind: 'indicator',
    });
  }
  if (read.length === 0) unmeasured += 1;
  return { checked, unmeasured, findings };
})()`

type CdpChannel = {
  evaluate: <T = unknown>(expression: string) => Promise<T>
  send: <T = unknown>(method: string, params?: Record<string, unknown>) => Promise<T>
}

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
  // Resting signature per control, so the indicator pass reads only what focus changed.
  await cdp.evaluate<void>(
    `window.__a11yRest = [...document.querySelectorAll('[data-a11y-control]')].map((node) => {
      const style = getComputedStyle(node);
      return {
        outlineColor: style.outlineColor,
        outlineWidth: style.outlineWidth,
        boxShadow: style.boxShadow,
        borderTopColor: style.borderTopColor,
      };
    })`,
  )

  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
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
      const pseudo = state === 'hover' ? 'hover' : 'focus-visible'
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

async function main(): Promise<void> {
  const problems: string[] = []
  let surfaces = 0
  let controls = 0
  let images = 0
  let checked = 0
  let unresolved = 0
  let interactionChecked = 0
  let interactionControls = 0
  let indicatorChecked = 0
  let indicatorUnmeasured = 0
  await withBrowser(async (cdp, base) => {
    await cdp.send('Page.enable')
    await cdp.send('Runtime.enable')

    // The title screen is part of the shipped UI, so the gate begins there before the
    // deterministic measure page switches to each gameplay screen.
    await cdp.send('Page.navigate', { url: `${base}/` })
    await waitFor(cdp, 'Boolean(document.querySelector(".menu"))')
    for (const width of MEASURE_VIEWPORTS) {
      const snapshot = await collect(cdp, 'title', Number(width))
      problems.push(...accessibilityProblems(snapshot))
      const states = await collectControlStates(cdp, 'title')
      problems.push(...contrastProblems({ ...snapshot, contrast: states.findings }))
      interactionChecked += states.checked
      interactionControls += states.controls
      indicatorChecked += states.indicatorChecked
      indicatorUnmeasured += states.indicatorUnmeasured
      surfaces += 1
      controls += snapshot.controls.filter((control) => !control.hidden).length
      images += snapshot.images.filter((image) => !image.hidden).length
      checked += snapshot.contrastChecked
      unresolved += snapshot.contrastUnresolved
    }

    await cdp.send('Page.navigate', { url: `${base}/measure.html?screen=map&a11y=1` })
    await waitFor(cdp, 'window.__measureReady === true')
    for (const screen of MEASURE_SCREENS) {
      for (const width of MEASURE_VIEWPORTS) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: Number(width),
          height: MEASURE_HEIGHT,
          deviceScaleFactor: 1,
          mobile: false,
        })
        await cdp.evaluate<void>(
          `window.__measureScreen?.(${JSON.stringify(screen)}).then(() => {
            if (window.__measureReady !== true) throw new Error('screen did not signal ready')
          })`,
        )
        await new Promise((resolve) => setTimeout(resolve, 40))
        const snapshot = await collect(cdp, screen, Number(width))
        problems.push(...accessibilityProblems(snapshot))
        const states = await collectControlStates(cdp, screen)
        problems.push(...contrastProblems({ ...snapshot, contrast: states.findings }))
        interactionChecked += states.checked
        interactionControls += states.controls
        indicatorChecked += states.indicatorChecked
        indicatorUnmeasured += states.indicatorUnmeasured
        surfaces += 1
        controls += snapshot.controls.filter((control) => !control.hidden).length
        images += snapshot.images.filter((image) => !image.hidden).length
        checked += snapshot.contrastChecked
        unresolved += snapshot.contrastUnresolved
      }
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
    for (const width of MEASURE_VIEWPORTS) {
      const snapshot = await collect(cdp, 'map-place-card', Number(width))
      problems.push(...accessibilityProblems(snapshot))
      const states = await collectControlStates(cdp, 'map-place-card')
      problems.push(...contrastProblems({ ...snapshot, contrast: states.findings }))
      interactionChecked += states.checked
      interactionControls += states.controls
      indicatorChecked += states.indicatorChecked
      indicatorUnmeasured += states.indicatorUnmeasured
      surfaces += 1
      controls += snapshot.controls.filter((control) => !control.hidden).length
      images += snapshot.images.filter((image) => !image.hidden).length
      checked += snapshot.contrastChecked
      unresolved += snapshot.contrastUnresolved
    }
  })

  for (const problem of problems) process.stdout.write(`ui:a11y ${problem}\n`)
  process.stdout.write(
    `ui:a11y - ${surfaces} surfaces at ${MEASURE_VIEWPORTS.join('/')}; ${controls} controls, ` +
      `${images} images, ${checked} text pairs checked (${unresolved} without a resolvable ` +
      `background), ${interactionControls} controls re-read in hover and focus-visible ` +
      `(${interactionChecked} state pairs), ${indicatorChecked} focus indicators measured ` +
      `at 3:1 (${indicatorUnmeasured} with no readable outline, border or shadow), ` +
      `${problems.length} problems\n`,
  )
  if (problems.length > 0) process.exitCode = 1
}

if (process.argv[1]?.endsWith('ui-a11y.ts')) {
  await main()
}
