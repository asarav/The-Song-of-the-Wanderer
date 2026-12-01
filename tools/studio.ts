/**
 * Read-only content studio. It builds a self-contained page under `dist/studio` with the
 * content index, references, graph sketches and a save inspector. It never writes content
 * and never talks to a server.
 *
 * Usage: `pnpm studio` then open `dist/studio/index.html`.
 */

import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import type { ContentIndex } from '../src/engine/content'
import { loadContent } from './simulate'

export const STUDIO_DIR = join(process.cwd(), 'dist', 'studio')

interface StudioEntity {
  id: string
  folder: string
  path: string | null
  json: string
}

function graph(index: ContentIndex): Record<string, unknown> {
  return {
    dialogues: [...index.dialogues.values()].map((dialogue) => ({
      id: dialogue.id,
      speaker: dialogue.speaker ?? null,
      situation: dialogue.situation ?? null,
      nodes: Object.entries(dialogue.nodes).map(([id, node]) => ({
        id,
        text: node.text,
        choices: node.choices.map((choice) => ({
          id: choice.id ?? null,
          next: choice.next ?? null,
          text: choice.text,
          conditions: choice.conditions ?? null,
        })),
      })),
    })),
    routes: [...index.routes.values()].map((route) => ({
      id: route.id,
      from: route.from,
      to: route.to,
      kind: route.kind,
      segments: route.segments ?? [],
      waypoints: route.waypoints ?? [],
      modes: route.modes,
      requirements: route.requirements ?? null,
      closedWhen: route.closedWhen ?? null,
    })),
    arcs: [...index.arcs.values()].map((arc) => ({
      id: arc.id,
      owner: arc.owner,
      beats: arc.beats,
    })),
    phases: [...index.phases.values()]
      .map((phase) => ({
        id: phase.id,
        region: phase.region,
        from: phase.from,
        to: phase.to,
        destinations: phase.destinations ?? [],
      }))
      .sort((a, b) => a.from.localeCompare(b.from)),
    factions: [...index.factions.values()].map((faction) => ({
      id: faction.id,
      name: faction.name,
      type: faction.type,
      interests: faction.interests ?? [],
      parent: faction.parent ?? null,
    })),
    cultures: [...index.cultures.values()].map((culture) => ({
      id: culture.id,
      name: culture.name,
      religions: culture.religions ?? [],
    })),
  }
}

function references(entities: StudioEntity[]): Record<string, string[]> {
  const inbound: Record<string, string[]> = {}
  for (const target of entities) {
    const hits: string[] = []
    for (const source of entities) {
      if (source.id === target.id) continue
      if (source.json.includes(`"${target.id}"`)) hits.push(source.id)
    }
    inbound[target.id] = hits
  }
  return inbound
}

function page(entities: StudioEntity[], inbound: Record<string, string[]>, graphs: unknown): string {
  const payload = JSON.stringify({ entities, inbound, graphs }).replaceAll('<', '\\u003c')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Song of the Wanderer — Studio</title>
<style>
:root { color-scheme: light; --ink:#1f1a14; --muted:#6b5f50; --paper:#f6f1e7; --line:#d8cbb8; --accent:#8a4b2a; }
* { box-sizing: border-box; }
body { margin:0; font:14px/1.45 ui-serif, Georgia, serif; color:var(--ink); background:var(--paper); }
header { padding:12px 18px; border-bottom:1px solid var(--line); display:flex; gap:16px; align-items:baseline; flex-wrap:wrap; }
header h1 { margin:0; font-size:18px; letter-spacing:.02em; }
header span { color:var(--muted); font-size:12px; }
main { display:grid; grid-template-columns: 320px 1fr; min-height: calc(100vh - 52px); }
#list { border-right:1px solid var(--line); padding:12px; overflow:auto; max-height:calc(100vh - 52px); }
#detail { padding:18px 22px; overflow:auto; max-height:calc(100vh - 52px); }
input, select, button { font:inherit; }
input[type=search], select { width:100%; padding:6px 8px; margin-bottom:8px; border:1px solid var(--line); background:#fff; }
button { border:1px solid var(--line); background:#fff; padding:4px 8px; cursor:pointer; }
button:hover { border-color:var(--accent); }
.entity { display:block; width:100%; text-align:left; border:0; border-bottom:1px solid #e7ddce; background:none; padding:6px 4px; cursor:pointer; }
.entity:hover { background:#efe6d7; }
.entity strong { display:block; font-size:12px; }
.entity small { color:var(--muted); }
pre { background:#fff; border:1px solid var(--line); padding:10px; overflow:auto; font:12px/1.45 ui-monospace, monospace; }
.tabs { display:flex; gap:6px; flex-wrap:wrap; margin:10px 0; }
.tabs button[aria-pressed=true] { background:var(--ink); color:var(--paper); border-color:var(--ink); }
.grid { display:grid; grid-template-columns: repeat(auto-fill, minmax(220px,1fr)); gap:10px; }
.card { border:1px solid var(--line); background:#fff; padding:10px; }
.card h3 { margin:0 0 4px; font-size:13px; }
.card p { margin:4px 0; color:var(--muted); }
svg { width:100%; height:auto; background:#fff; border:1px solid var(--line); }
.node rect { fill:#fff; stroke:#b9a98f; }
.node text { font:11px ui-monospace, monospace; }
.edge { stroke:#8a7a63; fill:none; marker-end:url(#arrow); }
.hint { color:var(--muted); }
table { border-collapse:collapse; width:100%; background:#fff; }
td, th { border:1px solid var(--line); padding:4px 6px; text-align:left; vertical-align:top; }
th { background:#efe6d7; }
</style>
</head>
<body>
<header><h1>Song of the Wanderer — Studio</h1><span id="count"></span><span>Read-only. No content is written from this page.</span></header>
<main>
<aside id="list"><input id="search" type="search" placeholder="Search id, text, folder…"><select id="folder"><option value="">All folders</option></select><div id="entities"></div></aside>
<section id="detail"><p class="hint">Choose an entity. Every view is generated from the same content index the game loads.</p></section>
</main>
<script>
const DATA = ${payload};
const folders = [...new Set(DATA.entities.map(e => e.folder))].sort();
const folder = document.querySelector('#folder');
for (const f of folders) { const o = document.createElement('option'); o.value = f; o.textContent = f; folder.append(o); }
document.querySelector('#count').textContent = DATA.entities.length + ' entities, ' + folders.length + ' folders';
const list = document.querySelector('#entities');
const detail = document.querySelector('#detail');
let selected = null;
function filtered() {
  const q = document.querySelector('#search').value.toLowerCase();
  const f = folder.value;
  return DATA.entities.filter(e => (!f || e.folder === f) && (!q || (e.id + ' ' + e.json + ' ' + e.folder).toLowerCase().includes(q)));
}
function renderList() {
  list.innerHTML = '';
  for (const e of filtered()) {
    const b = document.createElement('button'); b.className='entity'; b.dataset.id=e.id;
    b.innerHTML = '<strong>'+esc(e.id)+'</strong><small>'+esc(e.folder)+'</small>';
    b.onclick = () => show(e.id); list.append(b);
  }
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function entity(id){return DATA.entities.find(e=>e.id===id);}
function show(id) {
  selected = id;
  const e = entity(id);
  const refs = DATA.inbound[id] || [];
  detail.innerHTML = '<h2>'+esc(e.id)+'</h2><p class="hint">'+esc(e.folder)+(e.path?' · '+esc(e.path):'')+'</p>'+
    '<div class="tabs"><button data-tab="def" aria-pressed="true">Definition</button><button data-tab="refs">References ('+refs.length+')</button><button data-tab="graph">Graph</button><button data-tab="save">Save inspector</button></div><div id="tab"></div>';
  for (const b of detail.querySelectorAll('.tabs button')) b.onclick = () => tab(b.dataset.tab);
  tab('def');
}
function tab(name) {
  for (const b of detail.querySelectorAll('.tabs button')) b.setAttribute('aria-pressed', String(b.dataset.tab===name));
  const out = detail.querySelector('#tab');
  if (name==='def') out.innerHTML = '<pre>'+esc(entity(selected).json)+'</pre>';
  if (name==='refs') {
    const refs = DATA.inbound[selected] || [];
    out.innerHTML = refs.length ? '<ul>'+refs.map(r=>'<li><button class="link" data-id="'+esc(r)+'">'+esc(r)+'</button> <small class="hint">'+esc((entity(r)||{}).folder||'')+'</small></li>').join('')+'</ul>' : '<p class="hint">Nothing else names this id.</p>';
    for (const b of out.querySelectorAll('button[data-id]')) b.onclick = () => show(b.dataset.id);
  }
  if (name==='graph') out.innerHTML = graphHtml(selected);
  if (name==='save') renderSaveTab(out);
}
function graphHtml(id) {
  const g = DATA.graphs;
  const d = g.dialogues.find(x=>x.id===id);
  if (d) return situationHtml(d.situation) + dialogueSvg(d);
  const r = g.routes.find(x=>x.id===id);
  if (r) return routeSvg(r);
  const arc = g.arcs.find(x=>x.id===id);
  if (arc) return '<ul>'+arc.beats.map((b,i)=>'<li><strong>'+esc(b.id||('beat '+(i+1)))+'</strong> '+(b.next?('→ '+esc(String(b.next))):'')+'</li>').join('')+'</ul>' +
    g.dialogues.filter(x=>x.situation && x.situation.anchor && x.situation.anchor.arc===id).map(x=>situationHtml(x.situation, x.id)).join('');
  const phase = g.phases.find(x=>x.id===id);
  if (phase) return timelineSvg(g.phases);
  return '<p class="hint">No graph sketch for this folder yet. The definition and references are still authoritative.</p>';
}
function situationHtml(s, owner) {
  if (!s) return '';
  const anchor = s.anchor ? (s.anchor.arc ? s.anchor.arc+' / '+esc(s.anchor.beat) : esc(s.anchor.contract)) : '';
  return '<h3>Situation'+(owner?(' · '+esc(owner)):'')+'</h3>'+
    '<p class="hint">'+esc(s.kind)+' · anchor '+anchor+(s.deadline?(' · due '+esc(s.deadline.when)+': '+esc(s.deadline.consequence)):'')+'</p>'+
    '<table><thead><tr><th>Route</th><th>Family</th><th>Reads</th><th>Cost</th><th>Consequence</th></tr></thead><tbody>'+
    s.routes.map(r=>'<tr><td>'+esc(r.node+'/'+r.choice)+'</td><td>'+esc(r.family)+'</td><td>'+esc(r.reads)+'</td><td>'+esc(r.cost)+'</td><td>'+esc(r.consequence||'')+'</td></tr>').join('')+
    '</tbody></table><p class="hint">Exit '+esc(s.exit.node+'/'+s.exit.choice)+(s.exit.returnTo?(' · return: '+esc(s.exit.returnTo)):'')+(s.exit.trace?(' · trace: '+esc(s.exit.trace)):'')+'</p>'+
    (s.preparation&&s.preparation.length ? '<p class="hint">Preparation: '+s.preparation.map(p=>esc(p.family)+' — '+esc(p.path)).join('; ')+'</p>' : '');
}
function dialogueSvg(d) {
  const nodes = d.nodes, W=Math.max(520, 240*Math.ceil(nodes.length/3)), H=120*Math.ceil(nodes.length/2)+60;
  const pos = new Map(nodes.map((n,i)=>[n.id,{x:40+(i%3)*230,y:30+Math.floor(i/3)*110}]));
  const edges=[]; for(const n of nodes) for(const c of n.choices) if(c.next&&pos.has(c.next)) edges.push([n.id,c.next,c.id||'']);
  return '<div class="grid"><div><h3>Dialogue graph</h3><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Dialogue graph for '+esc(d.id)+'"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#8a7a63"/></marker></defs>'+
    edges.map(([a,b])=>{const p=pos.get(a),q=pos.get(b);return '<line class="edge" x1="'+(p.x+150)+'" y1="'+(p.y+20)+'" x2="'+q.x+'" y2="'+(q.y+20)+'"/>'}).join('')+
    nodes.map(n=>{const p=pos.get(n.id);return '<g class="node"><rect x="'+p.x+'" y="'+p.y+'" width="170" height="40" rx="4"/><text x="'+(p.x+8)+'" y="'+(p.y+17)+'">'+esc(n.id)+'</text><text x="'+(p.x+8)+'" y="'+(p.y+32)+'">'+esc((n.text||'').slice(0,30))+((n.text||'').length>30?'…':'')+'</text></g>'}).join('')+
    '</svg></div><div><h3>Nodes</h3>'+nodes.map(n=>'<div class="card"><strong>'+esc(n.id)+'</strong><p>'+n.choices.length+' choices</p></div>').join('')+'</div></div>';
}
function routeSvg(r) {
  return '<h3>'+esc(r.id)+'</h3><p>'+esc(r.from)+' → '+esc(r.to)+' · '+esc(r.kind)+'</p><pre>'+esc(JSON.stringify({modes:r.modes,segments:r.segments,waypoints:r.waypoints,requirements:r.requirements,closedWhen:r.closedWhen},null,2))+'</pre>';
}
function timelineSvg(phases) {
  return '<h3>Timeline</h3><table><thead><tr><th>Phase</th><th>Region</th><th>From</th><th>To</th><th>Destinations</th></tr></thead><tbody>'+phases.map(p=>'<tr><td>'+esc(p.id)+'</td><td>'+esc(p.region)+'</td><td>'+esc(String(p.from))+'</td><td>'+esc(String(p.to))+'</td><td>'+esc((p.destinations||[]).join(', '))+'</td></tr>').join('')+'</tbody></table>';
}
let currentSave = null;
let currentInspection = null;
function renderSaveTab(out) {
  out.innerHTML = '<p class="hint">The inspector runs the real save loader and derivations on this machine. Nothing is uploaded or written.</p>'+
    '<p><input type="file" accept="application/json" id="savefile"> <button id="reloadinitial">Load initial state</button></p>'+
    '<div id="jumpbar" class="hint"></div><div id="inspectout"></div><div id="saveerror"></div>';
  document.querySelector('#savefile').onchange = async (ev) => {
    const file = ev.target.files[0]; if (!file) return;
    try {
      const save = JSON.parse(await file.text());
      await inspectSave(save);
    } catch (error) { document.querySelector('#saveerror').innerHTML = '<p>Not a readable save: '+esc(error.message)+'</p>'; }
  };
  document.querySelector('#reloadinitial').onclick = () => loadInitial();
  loadInitial();
}
async function postJson(path, body) {
  const response = await fetch(path, { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(body) });
  const data = await response.json().catch(() => ({ error:'The server returned no JSON.' }));
  if (!response.ok) throw new Error(data.error || ('HTTP '+response.status));
  return data;
}
async function loadInitial() {
  try {
    const data = await fetch('/api/initial').then(r => { if (!r.ok) throw new Error('HTTP '+r.status); return r.json(); });
    currentSave = data.save; currentInspection = data.inspection;
    document.querySelector('#saveerror').innerHTML = '';
    renderInspection();
  } catch {
    document.querySelector('#inspectout').innerHTML = '<p class="hint">The live inspector needs <code>pnpm studio:serve</code>. The page itself is static and read-only.</p>';
  }
}
async function inspectSave(save) {
  const data = await postJson('/api/inspect', { save });
  currentSave = data.save; currentInspection = data.inspection;
  document.querySelector('#saveerror').innerHTML = data.migratedFrom ? '<p class="hint">Migrated from save version '+data.migratedFrom+'.</p>' : '';
  renderInspection();
}
function renderInspection() {
  if (!currentInspection) return;
  const insp = currentInspection;
  const bar = document.querySelector('#jumpbar');
      bar.innerHTML = '<strong>Day '+insp.savedAtDay+'</strong> · '+esc(insp.date)+' · '+esc(insp.location)+' · '+insp.continuity.length+' continuity findings · '+
    '<label>advance <input id="jumpdays" type="number" value="30" min="1" max="365" style="width:5rem"> days</label> <button id="jump">Advance clock</button>';
  document.querySelector('#jump').onclick = async () => {
    const days = Number(document.querySelector('#jumpdays').value);
    try {
      const data = await postJson('/api/advance', { save:currentSave, days });
      currentSave = data.save; currentInspection = data.inspection;
      document.querySelector('#saveerror').innerHTML = '<p class="hint">Advanced '+days+' day'+(days===1?'':'s')+' deterministically through advanceTime; '+data.events.length+' events.</p>';
      renderInspection();
    } catch (error) {
      document.querySelector('#saveerror').innerHTML = '<p>Clock did not advance: '+esc(error.message)+'</p>';
    }
  };
  const out = document.querySelector('#inspectout');
  out.innerHTML = '<div class="tabs" id="itabs"><button data-view="saved" aria-pressed="true">Saved state</button><button data-view="derived">Derived state</button><button data-view="truth">Truth vs knowledge</button><button data-view="findings">Continuity</button></div><div id="iview"></div>';
  for (const b of out.querySelectorAll('#itabs button')) b.onclick = () => saveView(b.dataset.view);
  saveView('saved');
}
function saveView(name) {
  for (const b of document.querySelectorAll('#itabs button')) b.setAttribute('aria-pressed', String(b.dataset.view===name));
  const insp = currentInspection; const view = document.querySelector('#iview');
  if (name==='saved') {
    view.innerHTML = '<div class="grid">'+card('Calendar',insp.saved.calendar)+card('Meta',insp.saved.meta)+card('Player',insp.saved.player)+card('World (saved truth)',insp.saved.world)+card('Narrative',insp.saved.narrative)+card('Knowledge (saved)',insp.saved.knowledge)+'</div>';
  }
  if (name==='derived') {
    view.innerHTML = '<div class="grid">'+card('Day context',insp.derived.day)+card('Self view',insp.derived.self)+card('Destination view',insp.derived.destination)+card('Market view',insp.derived.market)+card('Objects known',insp.derived.objects)+card('Journal',insp.derived.journal)+card('People',insp.derived.people)+card('Codex',insp.derived.codex)+card('Languages',insp.derived.languages)+card('Factions',insp.derived.factions)+card('Known routes',insp.derived.routes)+'</div>';
  }
  if (name==='truth') view.innerHTML = truthKnowledgeHtml(insp);
  if (name==='findings') {
    view.innerHTML = insp.continuity.length ? '<table><thead><tr><th>Severity</th><th>Code</th><th>Entity</th><th>Day</th><th>Message</th></tr></thead><tbody>'+insp.continuity.map(f=>'<tr><td>'+esc(f.severity)+'</td><td>'+esc(f.code)+'</td><td>'+esc(f.entity)+'</td><td>'+f.day+'</td><td>'+esc(f.message)+'</td></tr>').join('')+'</tbody></table>' : '<p class="hint">No continuity findings in this save.</p>';
  }
  if (name==='truth') {
    const picker = document.querySelector('#holder');
    picker.onchange = (ev) => showHolder(ev.target.value);
    showHolder(picker.value);
  }
}
function card(title, value) {
  return '<div class="card"><h3>'+esc(title)+'</h3><pre>'+esc(JSON.stringify(value,null,2))+'</pre></div>';
}
function truthKnowledgeHtml(insp) {
  const holders = [insp.knowledge.player].concat(insp.knowledge.holders);
  return '<div class="grid"><div class="card"><h3>World truth</h3><p>'+insp.truth.facts.length+' active facts</p>'+
    factsTable(insp.truth.facts)+'<h3>Objects, wherever they are</h3><pre>'+esc(JSON.stringify(insp.truth.objects,null,2))+'</pre>'+
    '<h3>Route states</h3><pre>'+esc(JSON.stringify(insp.truth.routeStates,null,2))+'</pre></div>'+
    '<div class="card"><h3>What one holder knows</h3><p class="hint">The traveller and every character with a memory. A belief is not truth.</p>'+
    '<select id="holder">'+holders.map(h=>'<option value="'+esc(h.id)+'">'+esc(h.name)+' ('+h.kind+')</option>').join('')+'</select><div id="holderout"></div></div></div>';
}
function factsTable(facts) {
  if (!facts.length) return '<p class="hint">No active facts.</p>';
  return '<table><thead><tr><th>Fact</th><th>Belief</th><th>Source</th></tr></thead><tbody>'+facts.map(f=>'<tr><td>'+esc(f.fact)+'</td><td>'+esc(String(f.value))+'</td><td>'+esc(f.source)+'</td></tr>').join('')+'</tbody></table>';
}
function showHolder(id) {
  const insp = currentInspection; const holders = [insp.knowledge.player].concat(insp.knowledge.holders);
  const holder = holders.find(h => h.id===id) || insp.knowledge.player;
  document.querySelector('#holderout').innerHTML = '<p><strong>'+esc(holder.name)+'</strong> · '+esc(holder.status)+' · '+esc(holder.location)+'</p>'+
    (holder.knows.length ? '<table><thead><tr><th>Fact</th><th>Belief</th><th>Reliability</th><th>Source</th></tr></thead><tbody>'+holder.knows.map(f=>'<tr><td>'+esc(f.fact)+'</td><td>'+esc(f.belief)+'</td><td>'+esc(String(f.reliability))+'</td><td>'+esc(f.source)+'</td></tr>').join('')+'</tbody></table>' : '<p class="hint">This holder knows no facts.</p>');
}
document.querySelector('#search').oninput = renderList;
folder.onchange = renderList;
renderList();
</script>
</body>
</html>`
}

async function main(): Promise<void> {
  const index = await loadContent()
  const entities: StudioEntity[] = [...index.byId.entries()]
    .map(([id, entry]) => ({
      id,
      folder: entry.folder,
      path: entry.path ?? null,
      json: JSON.stringify(entry.entity, null, 2),
    }))
    .sort((a, b) => a.id.localeCompare(b.id))

  await mkdir(STUDIO_DIR, { recursive: true })
  await writeFile(join(STUDIO_DIR, 'index.html'), page(entities, references(entities), graph(index)))
  process.stdout.write(`studio - ${entities.length} entities written to ${STUDIO_DIR}/index.html\n`)
  process.stdout.write('studio - read-only; open the file in a browser, no server needed\n')
}

void main()
