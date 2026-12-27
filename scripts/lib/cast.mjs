// Simo's colleagues, and a portrait for anyone who describes themselves in words.
//
// Simo herself is drawn only in mascot.mjs. This file draws other small figures in the
// same box (80 by 80), with the same line and the same palette, from a short list of
// choices: hair, glasses, the colour of a top, something to hold. A portrait is built
// from the choices a person writes down. It is never traced from a photograph, and no
// figure here is a drawing of a real person (docs/BRAND.md).
import { BRAND as B } from './mascot.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const HAIR = ['long', 'bob', 'short', 'bun', 'curly', 'none'];
export const GLASSES = ['none', 'round', 'square'];
export const HOLDS = ['none', 'note', 'laptop', 'heart', 'cup', 'book'];
export const SKIN = { light: '#fde6d2', warm: '#f3cfae', tan: '#dba77d', brown: '#a8744f', deep: '#7a5138' };
const hex = (c, name) => { if (!/^#[0-9a-fA-F]{6}$/.test(String(c))) throw new Error(`${name} must be a colour like #7fa08a.`); return c; };

export function figure(o = {}) {
  const hair = HAIR.includes(o.hair) ? o.hair : 'short', glasses = GLASSES.includes(o.glasses) ? o.glasses : 'none', holds = HOLDS.includes(o.holds) ? o.holds : 'none';
  const hc = hex(o.hairColour || B.hair, 'hairColour'), top = hex(o.top || '#7fa08a', 'top'), skin = SKIN[o.skin] || SKIN.light, shoes = hex(o.shoes || '#5b6370', 'shoes');
  const ink = B.ink, dark = o.theme === 'dark', edge = dark ? B.edgeDark : ink, prop = dark ? '#d7dce2' : ink;
  const arm = (d, hx, hy) => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="7.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${top}" stroke-width="5" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="2.9" fill="${skin}" stroke="${ink}" stroke-width="1.6"/>`;
  const armL = arm('M28 57q-6 3-7 9', 21, 67);
  const back = {
    long: `<path d="M19.5 33q0-22 20.5-22t20.5 22v19q0 8.5-6 9.5h-29q-6-1-6-9.5Z" fill="${hc}" stroke="${edge}" stroke-width="1.8" stroke-linejoin="round"/>`,
    bob: `<path d="M20 33q0-21.5 20-21.500t20 21.500v9q0 6.500-5 7.500h-30q-5-1-5-7.500Z" fill="${hc}" stroke="${edge}" stroke-width="1.8" stroke-linejoin="round"/>`,
    short: `<path d="M22 33q0-20.5 18-20.500t18 20.500v2h-36Z" fill="${hc}" stroke="${edge}" stroke-width="1.8" stroke-linejoin="round"/>`,
    bun: `<circle cx="40" cy="10.5" r="6.5" fill="${hc}" stroke="${edge}" stroke-width="1.8"/><path d="M22 33q0-20.5 18-20.500t18 20.500v2h-36Z" fill="${hc}" stroke="${edge}" stroke-width="1.8" stroke-linejoin="round"/>`,
    curly: [[24, 26], [28, 17], [36, 12], [45, 12], [53, 17], [57, 26], [21, 35], [59, 35]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.2" fill="${hc}" stroke="${edge}" stroke-width="1.6"/>`).join(''),
    none: '',
  }[hair];
  const fringe = {
    long: `<path d="M23.3 32q.7-17.5 16.7-18q16.2.5 16.7 18q-6.2-2.6-10-10.5q-6.7 9.3-23.4 10.5Z" fill="${hc}" stroke="${hc}" stroke-linejoin="round"/>`,
    bob: `<path d="M23.3 32q.7-17.5 16.7-18q16.2.5 16.7 18q-8-.5-16.700-8q-8.700 7.500-16.700 8Z" fill="${hc}" stroke="${hc}" stroke-linejoin="round"/>`,
    short: `<path d="M23.5 30q1-16 16.500-16.500q15.500.5 16.500 16.500q-5-5.500-9-6.500q-4 3-9.500 2.500q-8 0-14.500 4Z" fill="${hc}" stroke="${hc}" stroke-linejoin="round"/>`,
    bun: `<path d="M23.5 30q1-16 16.500-16.500q15.500.5 16.500 16.500q-7-7.500-16.500-7.500t-16.500 7.500Z" fill="${hc}" stroke="${hc}" stroke-linejoin="round"/>`,
    curly: [[29, 22], [36, 19], [44, 19], [51, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${hc}"/>`).join(''),
    none: '',
  }[hair];
  const eye = (x) => `<g class="simo-eye"><circle cx="${x}" cy="35.6" r="2.4" fill="${ink}"/><circle cx="${x + 0.8}" cy="34.7" r=".8" fill="#fff"/></g>`;
  const specs = glasses === 'round' ? `<circle cx="33" cy="35.5" r="5.7" fill="#fff" fill-opacity=".18" stroke="${B.rim}" stroke-width="1.5"/><circle cx="47" cy="35.5" r="5.7" fill="#fff" fill-opacity=".18" stroke="${B.rim}" stroke-width="1.5"/><path d="M38.7 35q1.3-1.3 2.6 0" fill="none" stroke="${B.rim}" stroke-width="1.5" stroke-linecap="round"/>`
    : glasses === 'square' ? `<rect x="27.3" y="30.6" width="11.400" height="9.800" rx="2.400" fill="#fff" fill-opacity=".18" stroke="${ink}" stroke-width="1.5"/><rect x="41.300" y="30.600" width="11.400" height="9.800" rx="2.400" fill="#fff" fill-opacity=".18" stroke="${ink}" stroke-width="1.5"/><path d="M38.7 35h2.600" stroke="${ink}" stroke-width="1.5"/>` : '';
  const held = {
    none: arm('M52 57q6 3 7 9', 59, 67),
    note: `${arm('M52 57q9-3 11-11', 63, 46)}<g class="simo-pop"><rect x="60" y="28" width="15" height="15" rx="1.8" fill="${B.sun}" stroke="${prop}" stroke-width="1.7" transform="rotate(8 67.500 35.500)"/><path d="M63.500 33.500h8M63.500 37h5.500" stroke="${prop}" stroke-width="1.300" stroke-linecap="round" transform="rotate(8 67.500 35.500)"/></g>`,
    laptop: `${arm('M52 58q6 0 9-3', 61, 55)}<path d="M59 44h16v10h-16Z" fill="${B.sky}" stroke="${prop}" stroke-width="1.7" stroke-linejoin="round"/><path d="M56.500 56.500h21" stroke="${prop}" stroke-width="2.400" stroke-linecap="round"/><path d="M64 48l-2 2 2 2M70 48l2 2-2 2" fill="none" stroke="${prop}" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round"/>`,
    heart: `${arm('M52 57q9-3 11-11', 63, 46)}<g class="simo-pop"><path d="M68 43q-8.500-5.500-8.500-10.500q0-4 3.800-4q3 0 4.700 3q1.700-3 4.700-3q3.800 0 3.800 4q0 5-8.500 10.500Z" fill="${B.seal}" stroke="${prop}" stroke-width="1.700" stroke-linejoin="round"/></g>`,
    cup: `${arm('M52 58q6 0 9-4', 61, 54)}<path d="M61.5 47h10v5q0 4-5 4t-5-4Z" fill="${B.cream}" stroke="${prop}" stroke-width="1.7" stroke-linejoin="round"/><path d="M71.5 48.5q3.5 0 3.5 2.5t-3.5 2.5" fill="none" stroke="${prop}" stroke-width="1.5"/>`,
    book: `${arm('M52 58q6 0 9-4', 61, 54)}<path d="M60 42h7.500v13h-7.500Z" fill="${B.blossom}" stroke="${prop}" stroke-width="1.600" stroke-linejoin="round"/><path d="M67.500 42h7.500v13h-7.500Z" fill="${B.cream}" stroke="${prop}" stroke-width="1.600" stroke-linejoin="round"/>`,
  }[holds];
  const pop = holds === 'note' ? '67px 36px' : '68px 36px';
  const css = o.animate === false ? '' : `@keyframes simo-hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}.simo-me{animation:simo-hop 2.4s ease-in-out infinite}@keyframes simo-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}.simo-eye{animation:simo-blink 4s infinite;transform-box:fill-box;transform-origin:center}@keyframes simo-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}.simo-pop{animation:simo-pop 1.8s ease-in-out infinite;transform-origin:${pop}}@media (prefers-reduced-motion: reduce){[class^="simo-"]{animation:none!important}}`;
  const body = `<ellipse cx="40" cy="77.5" rx="18" ry="2.1" fill="${dark ? '#000' : ink}" opacity="${dark ? '.35' : '.1'}"/><g class="simo-me">
    ${back}
    <ellipse cx="34" cy="75" rx="4.6" ry="2.5" fill="${shoes}" stroke="${ink}" stroke-width="1.5"/><ellipse cx="46" cy="75" rx="4.6" ry="2.5" fill="${shoes}" stroke="${ink}" stroke-width="1.5"/>
    <path d="M26.5 73q-2-14 5.5-21.5h16q7.5 7.5 5.5 21.5q-13.5 3-27 0Z" fill="${top}" stroke="${edge}" stroke-width="1.8" stroke-linejoin="round"/>
    ${o.detail || ''}
    ${armL}${held}
    <ellipse cx="40" cy="34" rx="16.5" ry="15.5" fill="${skin}" stroke="${ink}" stroke-width="2.2"/>
    ${fringe}
    <ellipse cx="27.3" cy="41" rx="2.7" ry="1.8" fill="${B.cheek}" opacity=".8"/><ellipse cx="52.7" cy="41" rx="2.7" ry="1.8" fill="${B.cheek}" opacity=".8"/>
    ${eye(33)}${eye(47)}${specs}
    <path d="M36.5 41.6q3.5 3.4 7 0" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/>
    ${o.over || ''}</g>`.replace(/(\d)\.(\d)00\b/g, '$1.$2');
  return { css, body };
}
export function figureSvg(o = {}, label = 'A small cartoon figure', size = 80) {
  const f = figure(o);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 80 80" role="img" aria-label="${esc(label)}">
  ${f.css ? `<style>${f.css}</style>` : ''}
  ${f.body}
</svg>
`;
}

// The cast: one colleague for each large family of skills. Simo stays the lead.
const ink = B.ink;
export const CAST = [
  { id: 'lu', name: 'Lu', zh: '路', means: 'the road', role: 'the product manager', says: 'I ask who it is for before I ask what it is.', family: 'Product skills',
    look: { hair: 'bob', hairColour: '#5a4636', top: '#7fa08a', skin: 'warm', holds: 'note', shoes: '#b48a4e', detail: `<path d="M33.500 52q6.500 4.500 13 0" fill="none" stroke="${ink}" stroke-width="1.500" stroke-linecap="round"/>` },
    label: 'Lu, a small cartoon product manager with bobbed brown hair and a sage green jumper, holding up a yellow sticky note' },
  { id: 'gong', name: 'Gong', zh: '工', means: 'the craft', role: 'the engineer', says: 'I run it before I say it works.', family: 'Engineering skills',
    look: { hair: 'short', hairColour: '#2f333b', top: '#6f8fb5', skin: 'tan', glasses: 'square', holds: 'laptop', shoes: '#22252c', detail: `<path d="M36 53v6M44 53v6" stroke="${B.cream}" stroke-width="1.400" stroke-linecap="round"/><path d="M33 51.800q7 5.500 14 0" fill="none" stroke="${ink}" stroke-width="1.500" stroke-linecap="round"/>`, over: `<path d="M22.500 33q0-19.500 17.500-19.500t17.500 19.500" fill="none" stroke="${ink}" stroke-width="2.600" stroke-linecap="round"/><rect x="19" y="30" width="5.500" height="9.500" rx="2.400" fill="${B.seal}" stroke="${ink}" stroke-width="1.400"/><rect x="55.500" y="30" width="5.500" height="9.500" rx="2.400" fill="${B.seal}" stroke="${ink}" stroke-width="1.400"/>` },
    label: 'Gong, a small cartoon engineer with short dark hair, square glasses, headphones and a blue hoodie, holding a laptop' },
  { id: 'an', name: 'An', zh: '安', means: 'calm and safe', role: 'the nurse', says: 'I say it plainly, then I say it again.', family: 'Health and care skills',
    look: { hair: 'bun', hairColour: '#3a2f2a', top: '#8fc0c4', skin: 'brown', holds: 'heart', shoes: '#fbf7ef', detail: `<path d="M35 52l5 6 5-6" fill="none" stroke="${ink}" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 53q-3 9 3 12" fill="none" stroke="${ink}" stroke-width="1.500" stroke-linecap="round"/><circle cx="38" cy="66" r="2.200" fill="${B.sun}" stroke="${ink}" stroke-width="1.200"/>` },
    label: 'An, a small cartoon nurse with her hair in a bun and pale teal scrubs with a stethoscope, holding up a heart' },
];
export const castSvg = (id, theme = 'light', size = 80) => { const c = CAST.find((x) => x.id === id); if (!c) throw new Error(`No one in the cast is called ${id}.`); return figureSvg({ ...c.look, theme }, c.label, size); };

// A portrait from a description in words: node scripts/simo-world.mjs portrait --hair bob --glasses round
export function portrait(o = {}) {
  const pick = (v, list, name) => { if (v !== undefined && !list.includes(v)) throw new Error(`${name} is one of: ${list.join(', ')}.`); return v; };
  const look = { hair: pick(o.hair, HAIR, 'hair') || 'short', glasses: pick(o.glasses, GLASSES, 'glasses') || 'none', holds: pick(o.holds, HOLDS, 'holds') || 'none', skin: pick(o.skin, Object.keys(SKIN), 'skin') || 'light', hairColour: o.hairColour, top: o.top, animate: false };
  const words = `A small cartoon portrait made from a written description: ${look.hair === 'none' ? 'no hair' : look.hair + ' hair'}, ${look.glasses === 'none' ? 'no glasses' : look.glasses + ' glasses'}${look.holds === 'none' ? '' : ', holding a ' + look.holds}`;
  return figureSvg(look, words, Number(o.size) || 240);
}
