// Reads every master skill once: frontmatter, body, sections and the other files in
// its folder. Shared by the v94 measurement tools so they all count the same thing.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const walk = (dir, base = dir, out = []) => {
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, base, out); else out.push(p.slice(base.length + 1));
  }
  return out;
};
export function parseSkill(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  const fm = {};
  if (m) for (const line of m[1].split('\n')) {
    const k = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (k) fm[k[1]] = k[2].replace(/^["']|["']$/g, '');
  }
  const body = m ? text.slice(m[0].length) : text;
  const sections = [...body.matchAll(/^##\s+(.+)$/gm)].map((x) => x[1].trim());
  return { fm, body, sections };
}
export function loadSkills(root = ROOT) {
  const dir = join(root, 'skills');
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const file = join(dir, name, 'SKILL.md');
    if (!existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    const { fm, body, sections } = parseSkill(text);
    const files = walk(join(dir, name)).filter((f) => f !== 'SKILL.md');
    out.push({ name, dir: join(dir, name), description: fm.description || '', fm, body, sections, files, text });
  }
  return out;
}
export const EXEC = new Set(['.py', '.js', '.mjs', '.cjs', '.ts', '.sh', '.bash', '.rb', '.pl', '.ps1']);
export const IMAGE = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.svg', '.ico', '.tiff']);
export const isExec = (f) => EXEC.has(extname(f).toLowerCase());
export const isImage = (f) => IMAGE.has(extname(f).toLowerCase());
// A rough token estimate: 4 characters a token for Latin text, 1.5 for CJK.
export const tokens = (s) => { const cjk = (s.match(/[\u3400-\u9fff]/g) || []).length; return Math.round((s.length - cjk) / 4 + cjk / 1.5); };
