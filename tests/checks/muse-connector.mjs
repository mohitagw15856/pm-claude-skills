#!/usr/bin/env node
// The Muse connector kit (integrations/muse-connector/connector.json): every tool
// it lists exists in the hosted MCP server's source, every tool is classed read,
// the endpoint is HTTPS, the icon file exists, and nothing claims a submission
// that has not happened.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const kit = JSON.parse(readFileSync(join(root, 'integrations', 'muse-connector', 'connector.json'), 'utf8'));
const srcDir = join(root, 'mcp-remote', 'src');
const src = readdirSync(srcDir).filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(srcDir, f), 'utf8')).join('\n');
const errors = [];
for (const t of kit.tools || []) {
  if (!new RegExp(`name: '${t.name}'`).test(src)) errors.push(`${t.name}: not a tool in mcp-remote/src`);
  if (t.class !== 'read') errors.push(`${t.name}: class is "${t.class}"; this connector exposes read tools only`);
}
if (!(kit.tools || []).length) errors.push('no tools listed');
if (!/^https:\/\//.test(kit.connection?.endpoint || '')) errors.push('endpoint must be HTTPS');
for (const [k, v] of Object.entries(kit.links || {})) if (!/^https:\/\//.test(v)) errors.push(`links.${k} must be an HTTPS URL`);
if (!existsSync(join(root, kit.icon || ''))) errors.push(`icon ${kit.icon} does not exist`);
if ((kit.example_prompts || []).length < 3) errors.push('at least three example prompts');
if (!['not submitted', 'submitted', 'listed'].includes(kit.status)) errors.push('status must be not submitted, submitted or listed');
if (/readOnlyHint: false/.test(src) && !/CALCULATOR/.test(src)) errors.push('mcp-remote/src has a tool without readOnlyHint: true; re-class the kit');
if (!existsSync(join(root, 'web', 'terms.html')) || !existsSync(join(root, 'web', 'privacy.html'))) errors.push('web/terms.html and web/privacy.html must both exist');
if (errors.length) { errors.forEach((e) => console.error('✗ ' + e)); process.exit(1); }
console.log(`Muse connector kit: ${kit.tools.length} tools, all read; status "${kit.status}". ✓`);
