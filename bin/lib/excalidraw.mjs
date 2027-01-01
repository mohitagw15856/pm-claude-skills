// A map written as arrows becomes a file Excalidraw can open and edit. No model call.
//
// Input is the part of Mermaid flowchart syntax that skills already write, or plain arrows:
//   A[Customer signs up] --> B[Welcome email]
//   B -->|opens| C{Activated?}
//   Sponsor -> Steering group: reports to
// Layout is a simple layered grid: a node sits one column after the furthest node pointing
// at it. It is meant as a starting point to drag around, not a finished drawing.
import { createHash } from 'node:crypto';

const seed = (s) => parseInt(createHash('sha256').update(s).digest('hex').slice(0, 7), 16);

export function parseEdges(text) {
  const nodes = new Map(), edges = [];
  const node = (raw) => {
    const m = raw.trim().match(/^([A-Za-z0-9_.-]+)\s*(?:\[\[?(.+?)\]?\]|\(\(?(.+?)\)?\)|\{(.+?)\})\s*$/);
    const id = m ? m[1] : raw.trim();
    const label = m ? (m[2] || m[3] || m[4]).replace(/^["']|["']$/g, '') : null;
    if (!id) return null;
    const shape = m && m[4] ? 'diamond' : m && m[3] ? 'ellipse' : 'rectangle';
    if (!nodes.has(id)) nodes.set(id, { id, label: label || id, shape });
    else if (label) Object.assign(nodes.get(id), { label, shape });
    return id;
  };
  for (const raw of text.split(/\r?\n/)) {
    let line = raw.trim().replace(/;$/, '');
    if (!line || /^(```|%%|graph\b|flowchart\b|subgraph\b|end$|classDef\b|class\b|style\b|linkStyle\b|direction\b)/i.test(line)) continue;
    let tail = null;
    const colon = line.match(/^(.*?(?:-->|->|---|==>).*?):\s*(.+)$/);
    if (colon && !/[[({]/.test(colon[2])) { line = colon[1]; tail = colon[2].trim(); }
    const parts = line.split(/\s*(-->\|[^|]*\||--\s[^-]+?\s-->|-\.->|==>|-->|->|---)\s*/);
    if (parts.length < 3) { node(line); continue; }
    for (let i = 0; i + 2 < parts.length; i += 2) {
      const from = node(parts[i]), to = node(parts[i + 2]);
      if (!from || !to) continue;
      const op = parts[i + 1];
      const label = (op.match(/^-->\|([^|]*)\|$/) || op.match(/^--\s(.+?)\s-->$/) || [])[1] || (i + 4 > parts.length ? tail : null);
      edges.push({ from, to, label: label ? label.trim() : null });
    }
  }
  return { nodes: [...nodes.values()], edges };
}

export function layout({ nodes, edges }) {
  const col = new Map(nodes.map((n) => [n.id, 0]));
  // Longest path from any root; the pass count is capped so a cycle cannot loop for ever.
  for (let pass = 0; pass < nodes.length; pass++) {
    let moved = false;
    for (const e of edges) if (e.from !== e.to && col.get(e.to) < col.get(e.from) + 1 && col.get(e.from) + 1 < nodes.length) { col.set(e.to, col.get(e.from) + 1); moved = true; }
    if (!moved) break;
  }
  const rows = new Map(); const at = new Map();
  for (const n of nodes) { const c = col.get(n.id), r = rows.get(c) || 0; rows.set(c, r + 1); at.set(n.id, { x: c * 320, y: r * 160 }); }
  return at;
}

export function toExcalidraw(text) {
  const graph = parseEdges(text);
  if (!graph.nodes.length) throw new Error('No nodes found. Write arrows such as: A[Sign up] --> B[Welcome email]');
  const at = layout(graph);
  const base = (id, type, x, y, width, height) => ({
    id, type, x, y, width, height, angle: 0, strokeColor: '#1e1e1e', backgroundColor: 'transparent', fillStyle: 'solid',
    strokeWidth: 2, strokeStyle: 'solid', roughness: 1, opacity: 100, groupIds: [], frameId: null, roundness: null,
    seed: seed(id), version: 1, versionNonce: seed(id + 'n'), isDeleted: false, boundElements: [], updated: 1, link: null, locked: false,
  });
  const textEl = (id, text, x, y, width, containerId) => ({
    ...base(id, 'text', x, y, width, 25), text, originalText: text, fontSize: 20, fontFamily: 1, textAlign: 'center',
    verticalAlign: 'middle', containerId, lineHeight: 1.25, baseline: 18, autoResize: true,
  });
  const W = 220, H = 90, elements = [], boxes = new Map();
  for (const n of graph.nodes) {
    const p = at.get(n.id), id = `n-${n.id}`;
    const box = { ...base(id, n.shape, p.x, p.y, W, H), roundness: n.shape === 'rectangle' ? { type: 3 } : n.shape === 'diamond' ? { type: 2 } : null, backgroundColor: '#f8f9fa' };
    box.boundElements.push({ type: 'text', id: `${id}-t` });
    boxes.set(n.id, box);
    elements.push(box, textEl(`${id}-t`, n.label, p.x + 10, p.y + H / 2 - 12, W - 20, id));
  }
  graph.edges.forEach((e, i) => {
    const a = boxes.get(e.from), b = boxes.get(e.to), id = `e-${i}-${e.from}-${e.to}`;
    const forward = b.x >= a.x;
    const sx = forward ? a.x + W : a.x, sy = a.y + H / 2, ex = forward ? b.x : b.x + W, ey = b.y + H / 2;
    const arrow = {
      ...base(id, 'arrow', sx, sy, Math.abs(ex - sx), Math.abs(ey - sy)), roundness: { type: 2 },
      points: [[0, 0], [ex - sx, ey - sy]], lastCommittedPoint: null,
      startBinding: { elementId: a.id, focus: 0, gap: 4 }, endBinding: { elementId: b.id, focus: 0, gap: 4 },
      startArrowhead: null, endArrowhead: 'arrow',
    };
    a.boundElements.push({ type: 'arrow', id }); b.boundElements.push({ type: 'arrow', id });
    elements.push(arrow);
    if (e.label) {
      arrow.boundElements.push({ type: 'text', id: `${id}-t` });
      elements.push({ ...textEl(`${id}-t`, e.label, (sx + ex) / 2 - 60, (sy + ey) / 2 - 12, 120, id), fontSize: 16, baseline: 14 });
    }
  });
  return {
    type: 'excalidraw', version: 2, source: 'https://github.com/mohitagw15856/pm-claude-skills',
    elements, appState: { gridSize: null, viewBackgroundColor: '#ffffff' }, files: {},
  };
}
