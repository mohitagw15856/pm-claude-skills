// Nib, the PM Skills mascot: a small page with a folded corner. A skill is one
// Markdown file, and so is Nib. This is the only place Nib is drawn; every image of
// Nib in the repository is generated from here (see docs/BRAND.md).
//
// Nib is drawn in an 80 by 80 box. nibParts() returns the style rules and the
// markup so that a larger picture can place Nib inside itself; nibSvg() returns a
// whole image.
export const BRAND = {
  page: '#fbf7ef',       // warm cream: Nib's body
  ink: '#2b2f36',        // outline, eyes, smile
  fold: '#a8c3a0',       // sage green: the folded corner, Nib's one signature colour
  cheek: '#e8b4b8',      // dusty pink
  sky: '#b8d0e8',        // pale blue: lens, accents
  sun: '#f2d27a',        // soft yellow: ideas
  line: '#c9c2b4',       // the two lines of "text" on Nib's front
  good: '#7fae8c',       // a found-it green
  limbDark: '#d7dce2',   // arms and legs on a dark background
  bgLight: '#fbf7ef', bgDark: '#15181d',
};
export const POSES = {
  wave: 'waving hello', point: 'pointing to the right', idea: 'with a bright idea', read: 'reading closely with a magnifying glass',
  tick: 'holding up a tick', think: 'thinking it over', sleep: 'asleep', cheer: 'cheering',
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function nibParts(pose = 'wave', theme = 'light', { animate = true } = {}) {
  if (!POSES[pose]) throw new Error(`Nib has no pose called ${pose}`);
  const B = BRAND, ink = B.ink, limb = theme === 'dark' ? B.limbDark : B.ink;
  const arm = (d, cls = '') => `<path${cls ? ` class="${cls}"` : ''} d="${d}" fill="none" stroke="${limb}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const armL = arm('M17 50q-6 2-8 8'), armR = arm('M61 50q6 2 8 8');
  const eyesOpen = `<circle cx="31" cy="38" r="2.8" fill="${ink}" class="nib-eye"/><circle cx="45" cy="38" r="2.8" fill="${ink}" class="nib-eye"/>`;
  const eyesHappy = `<path d="M28 39q3-4 6 0M42 39q3-4 6 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`;
  const eyesShut = `<path d="M28 38q3 3 6 0M42 38q3 3 6 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`;
  const smile = `<path d="M33 45q5 4 10 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`;
  const grin = `<path d="M32 44q6 7 12 0Z" fill="${ink}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>`;
  const hmm = `<path d="M34 47h8" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`;
  const oh = `<ellipse cx="38" cy="47" rx="2.2" ry="2.6" fill="none" stroke="${ink}" stroke-width="2"/>`;
  let eyes = eyesOpen, mouth = smile, extra = '', css = '';
  if (pose === 'wave') {
    extra = `${armL}<g class="nib-wave">${arm('M61 46q8-4 9-14')}<circle cx="70" cy="31" r="3" fill="${B.page}" stroke="${limb}" stroke-width="2"/></g>`;
    css = `@keyframes nib-wave{0%,100%{transform:rotate(0)}20%{transform:rotate(-18deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-14deg)}80%{transform:rotate(0)}}.nib-wave{animation:nib-wave 2.4s ease-in-out infinite;transform-origin:61px 46px}`;
  } else if (pose === 'point') {
    extra = `${armL}<g class="nib-poke">${arm('M61 46h12')}<path d="M70 42l5 4-5 4" fill="none" stroke="${B.good}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    css = `@keyframes nib-poke{0%,100%{transform:translateX(0)}50%{transform:translateX(3px)}}.nib-poke{animation:nib-poke 1.4s ease-in-out infinite}`;
  } else if (pose === 'idea') {
    eyes = eyesHappy;
    extra = `${armL}${armR}<g class="nib-glow"><circle cx="68" cy="13" r="6.5" fill="${B.sun}" stroke="${ink}" stroke-width="2"/><path d="M65 21h6" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><path d="M58 12h-3M78 12h3M61 6l-2-2M75 6l2-2" stroke="${B.sun}" stroke-width="2" stroke-linecap="round"/></g>`;
    css = `@keyframes nib-glow{0%,100%{opacity:.55}50%{opacity:1}}.nib-glow{animation:nib-glow 1.8s ease-in-out infinite}`;
  } else if (pose === 'read') {
    mouth = oh;
    extra = `${armL}<g class="nib-scan">${arm('M61 48l4-3')}<path d="M65.5 44.5l-2.5 2.5" stroke="${limb}" stroke-width="3.4" stroke-linecap="round"/><circle cx="70" cy="39" r="7" fill="${B.sky}" fill-opacity=".55" stroke="${limb}" stroke-width="2.4"/><path d="M66.5 37q2-3 5-2.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g>`;
    css = `@keyframes nib-scan{0%,100%{transform:translate(0,0)}50%{transform:translate(-2px,3px)}}.nib-scan{animation:nib-scan 2.2s ease-in-out infinite}`;
  } else if (pose === 'tick') {
    eyes = eyesHappy; mouth = grin;
    extra = `${armL}${arm('M61 46q6-3 7-9')}<g class="nib-pop"><circle cx="69" cy="27" r="9" fill="${B.good}" stroke="${ink}" stroke-width="2"/><path d="M64.5 27.5l3.2 3.2 6-7" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    css = `@keyframes nib-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}.nib-pop{animation:nib-pop 1.6s ease-in-out infinite;transform-origin:69px 27px}`;
  } else if (pose === 'think') {
    mouth = hmm;
    eyes = `<circle cx="32" cy="37" r="2.8" fill="${ink}" class="nib-eye"/><circle cx="46" cy="37" r="2.8" fill="${ink}" class="nib-eye"/>`;
    extra = `${armL}${arm('M61 54q7-1 5-7q-1-3-5-2')}<g class="nib-bob"><circle cx="66" cy="22" r="1.6" fill="${limb}"/><circle cx="70" cy="16" r="2.4" fill="${limb}"/><path d="M71 8.5q0-4.5 4-4.5t4 4q0 2.5-2.6 3.6q-1.4.6-1.4 2.4" fill="none" stroke="${limb}" stroke-width="2.4" stroke-linecap="round"/><circle cx="75" cy="18.5" r="1.5" fill="${limb}"/></g>`;
    css = `@keyframes nib-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}.nib-bob{animation:nib-bob 2s ease-in-out infinite}`;
  } else if (pose === 'sleep') {
    eyes = eyesShut; mouth = `<path d="M35 46q3 2 6 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
    extra = `${armL}${armR}<g class="nib-zz" fill="none" stroke="${limb}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M62 20h6l-6 6h6"/><path d="M71 9h4.5l-4.5 4.5h4.5"/></g>`;
    css = `@keyframes nib-zz{0%{opacity:0;transform:translateY(3px)}40%,70%{opacity:1}100%{opacity:0;transform:translateY(-4px)}}.nib-zz{animation:nib-zz 3s ease-in-out infinite}`;
  } else if (pose === 'cheer') {
    eyes = eyesHappy; mouth = grin;
    extra = `<g class="nib-up">${arm('M17 46q-8-4-9-14')}${arm('M61 46q8-4 9-14')}<circle cx="8" cy="31" r="3" fill="${B.page}" stroke="${limb}" stroke-width="2"/><circle cx="70" cy="31" r="3" fill="${B.page}" stroke="${limb}" stroke-width="2"/></g><g class="nib-conf"><circle cx="12" cy="12" r="2.2" fill="${B.cheek}"/><circle cx="72" cy="12" r="2.2" fill="${B.sky}"/><rect x="24" y="4" width="4" height="4" rx="1" fill="${B.sun}" transform="rotate(20 26 6)"/><rect x="58" y="3" width="4" height="4" rx="1" fill="${B.fold}" transform="rotate(-20 60 5)"/></g>`;
    css = `@keyframes nib-up{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}.nib-up{animation:nib-up .9s ease-in-out infinite}@keyframes nib-conf{0%{opacity:0;transform:translateY(-3px)}30%,70%{opacity:1}100%{opacity:0;transform:translateY(5px)}}.nib-conf{animation:nib-conf 1.8s ease-in-out infinite}`;
  }
  const legs = `<path d="M30 70v5M48 70v5" fill="none" stroke="${limb}" stroke-width="2.6" stroke-linecap="round"/><path d="M26.5 75.5h5M46.5 75.5h5" fill="none" stroke="${limb}" stroke-width="2.6" stroke-linecap="round"/>`;
  const body = `<g class="nib-me">${legs}
    <path d="M22 14h28l12 12v38a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6Z" fill="${B.page}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M50 14v8a4 4 0 0 0 4 4h8Z" fill="${B.fold}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M24 57h18M24 62h11" stroke="${B.line}" stroke-width="2" stroke-linecap="round"/>
    ${eyes}<circle cx="26.5" cy="45" r="2.8" fill="${B.cheek}"/><circle cx="49.5" cy="45" r="2.8" fill="${B.cheek}"/>
    ${mouth}
    ${extra}</g>`;
  const base = `@keyframes nib-hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}.nib-me{animation:nib-hop 2.4s ease-in-out infinite}@keyframes nib-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}.nib-eye{animation:nib-blink 4s infinite;transform-box:fill-box;transform-origin:center}`;
  const still = `@media (prefers-reduced-motion: reduce){[class^="nib-"]{animation:none!important;opacity:1!important}}`;
  return { css: animate ? base + css + still : '', body, label: `Nib, a small page character, ${POSES[pose]}` };
}
export function nibSvg(pose = 'wave', theme = 'light', { size = 80, animate = true, background = '' } = {}) {
  const p = nibParts(pose, theme, { animate });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 80 80" role="img" aria-label="${esc(p.label)}">
  ${p.css ? `<style>${p.css}</style>` : ''}${background ? `<rect width="80" height="80" rx="16" fill="${background}"/>` : ''}
  ${p.body}
</svg>
`;
}
