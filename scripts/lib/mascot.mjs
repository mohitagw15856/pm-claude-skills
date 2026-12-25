// Simo (思墨, "thought and ink"), the PM Skills mascot: a small lawyer in the black robe
// and red scarf worn in court in China, with round glasses and a plum blossom in
// her hair. She is an original character. This is the only place Simo is drawn;
// every image of her in the repository is generated from here (see docs/BRAND.md).
//
// Simo is drawn in an 80 by 80 box. simoParts() returns the style rules and the
// markup so that a larger picture can place her inside itself; simoSvg() returns a
// whole image.
export const BRAND = {
  skin: '#fde6d2',       // face and hands
  hair: '#262a33',       // long dark hair
  robe: '#22252c',       // the black robe
  ink: '#2b2f36',        // outlines, eyes, smile
  seal: '#c8452f',       // vermilion: the scarf and the seal
  blossom: '#f2b3bf',    // the plum blossom in her hair
  cheek: '#f0a9ae',
  rim: '#b48a4e',        // the glasses
  sage: '#a8c3a0', sky: '#b8d0e8', sun: '#f2d27a', good: '#7fae8c', wood: '#cfa97c', cream: '#fbf7ef',
  edgeDark: '#9aa5b6',   // the outline of dark shapes on a dark page
  bgLight: '#fbf7ef', bgDark: '#15181d',
};
export const POSES = {
  wave: 'waving hello', point: 'pointing to the right', idea: 'with a bright idea', read: 'reading closely with a magnifying glass',
  tick: 'holding up a tick', think: 'thinking it over', sleep: 'asleep', cheer: 'cheering',
  seal: 'pressing a red seal', law: 'holding the scales of justice', brush: 'holding a calligraphy brush',
  worry: 'looking worried, with a drop of sweat', tea: 'holding a cup of tea',
  lantern: 'holding a red lantern', mooncake: 'holding a mooncake', zongzi: 'holding a rice dumpling wrapped in leaves', envelope: 'holding out a red envelope',
};
// The poses for festivals; the rest are for every day.
export const FESTIVE = ['lantern', 'mooncake', 'zongzi', 'envelope'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function simoParts(pose = 'wave', theme = 'light', { animate = true } = {}) {
  if (!POSES[pose]) throw new Error(`Simo has no pose called ${pose}`);
  const B = BRAND, ink = B.ink, dark = theme === 'dark';
  const edge = dark ? B.edgeDark : ink;           // outline of hair and robe
  const prop = dark ? '#d7dce2' : ink;            // outline of things she holds
  // A sleeve with a hand at its end.
  const arm = (d, hx, hy) => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="7.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${B.robe}" stroke-width="5" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="2.9" fill="${B.skin}" stroke="${ink}" stroke-width="1.6"/>`;
  const armL = arm('M28 57q-6 3-7 9', 21, 67), armR = arm('M52 57q6 3 7 9', 59, 67);
  const eye = (x) => `<g class="simo-eye"><circle cx="${x}" cy="35.6" r="2.4" fill="${ink}"/><circle cx="${x + 0.8}" cy="34.7" r=".8" fill="#fff"/></g>`;
  const eyesOpen = eye(33) + eye(47);
  const eyesHappy = `<path d="M30.6 36.4q2.400-3.400 4.800 0M44.600 36.400q2.400-3.400 4.800 0" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/>`;
  const eyesShut = `<path d="M30.600 35.200q2.400 2.600 4.800 0M44.600 35.200q2.400 2.600 4.800 0" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/>`;
  const smile = `<path d="M36.500 41.600q3.500 3.400 7 0" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/>`;
  const grin = `<path d="M36 41.200q4 5.600 8 0Z" fill="${B.seal}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const hmm = `<path d="M37.500 43h5" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/>`;
  const oh = `<ellipse cx="40" cy="43" rx="1.700" ry="2" fill="none" stroke="${ink}" stroke-width="1.700"/>`;
  let eyes = eyesOpen, mouth = smile, arms = armL + armR, extra = '', css = '';
  if (pose === 'wave') {
    arms = `${armL}<g class="simo-wave">${arm('M52 57q10-2 12-12', 64, 45)}</g>`;
    css = `@keyframes simo-wave{0%,100%{transform:rotate(0)}20%{transform:rotate(-16deg)}40%{transform:rotate(7deg)}60%{transform:rotate(-12deg)}80%{transform:rotate(0)}}.simo-wave{animation:simo-wave 2.4s ease-in-out infinite;transform-origin:52px 57px}`;
  } else if (pose === 'point') {
    arms = `${armL}<g class="simo-poke">${arm('M52 58h11', 64, 58)}<path d="M69.500 54l5 4-5 4" fill="none" stroke="${B.good}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    css = `@keyframes simo-poke{0%,100%{transform:translateX(0)}50%{transform:translateX(3px)}}.simo-poke{animation:simo-poke 1.4s ease-in-out infinite}`;
  } else if (pose === 'idea') {
    eyes = eyesHappy;
    extra = `<g class="simo-glow"><circle cx="69" cy="13" r="6.500" fill="${B.sun}" stroke="${prop}" stroke-width="2"/><path d="M66 21h6" stroke="${prop}" stroke-width="2" stroke-linecap="round"/><path d="M59 12h-3M79 12h1M62 6l-2-2M76 6l2-2" stroke="${B.sun}" stroke-width="2" stroke-linecap="round"/></g>`;
    css = `@keyframes simo-glow{0%,100%{opacity:.55}50%{opacity:1}}.simo-glow{animation:simo-glow 1.8s ease-in-out infinite}`;
  } else if (pose === 'read') {
    mouth = oh;
    arms = `${armL}<g class="simo-scan">${arm('M52 58q6-1 9-6', 61, 52)}<path d="M62.500 50.500l2.500-2.500" stroke="${prop}" stroke-width="3.400" stroke-linecap="round"/><circle cx="69" cy="43.500" r="7" fill="${B.sky}" fill-opacity=".6" stroke="${prop}" stroke-width="2.400"/><path d="M65.500 41.500q2-3 5-2.500" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/></g>`;
    css = `@keyframes simo-scan{0%,100%{transform:translate(0,0)}50%{transform:translate(-2px,3px)}}.simo-scan{animation:simo-scan 2.2s ease-in-out infinite}`;
  } else if (pose === 'tick') {
    eyes = eyesHappy; mouth = grin;
    arms = `${armL}${arm('M52 57q9-3 11-11', 63, 46)}<g class="simo-pop"><circle cx="68" cy="36" r="8.500" fill="${B.good}" stroke="${prop}" stroke-width="2"/><path d="M63.800 36.500l3 3 5.600-6.600" fill="none" stroke="#fff" stroke-width="2.700" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    css = `@keyframes simo-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}.simo-pop{animation:simo-pop 1.6s ease-in-out infinite;transform-origin:68px 36px}`;
  } else if (pose === 'think') {
    mouth = hmm;
    arms = `${armL}${arm('M52 60q6-4 1-11', 53, 48.500)}`;
    extra = `<g class="simo-bob"><circle cx="66" cy="24" r="1.600" fill="${prop}"/><circle cx="70" cy="18" r="2.400" fill="${prop}"/><path d="M71 9.500q0-4.500 4-4.500t4 4q0 2.500-2.600 3.600q-1.400.6-1.400 2.400" fill="none" stroke="${prop}" stroke-width="2.400" stroke-linecap="round"/><circle cx="75" cy="19.500" r="1.500" fill="${prop}"/></g>`;
    css = `@keyframes simo-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}.simo-bob{animation:simo-bob 2s ease-in-out infinite}`;
  } else if (pose === 'sleep') {
    eyes = eyesShut; mouth = `<path d="M38 42.500q2 1.600 4 0" fill="none" stroke="${ink}" stroke-width="1.800" stroke-linecap="round"/>`;
    extra = `<g class="simo-zz" fill="none" stroke="${prop}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M64 20h6l-6 6h6"/><path d="M72.500 9h4.500l-4.500 4.500h4.500"/></g>`;
    css = `@keyframes simo-zz{0%{opacity:0;transform:translateY(3px)}40%,70%{opacity:1}100%{opacity:0;transform:translateY(-4px)}}.simo-zz{animation:simo-zz 3s ease-in-out infinite}`;
  } else if (pose === 'cheer') {
    eyes = eyesHappy; mouth = grin;
    arms = `<g class="simo-up">${arm('M28 57q-10-2-12-12', 16, 45)}${arm('M52 57q10-2 12-12', 64, 45)}</g>`;
    extra = `<g class="simo-conf"><circle cx="9" cy="14" r="2.200" fill="${B.blossom}"/><circle cx="73" cy="12" r="2.200" fill="${B.sky}"/><rect x="14" y="26" width="4" height="4" rx="1" fill="${B.sun}" transform="rotate(20 16 28)"/><rect x="66" y="24" width="4" height="4" rx="1" fill="${B.sage}" transform="rotate(-20 68 26)"/></g>`;
    css = `@keyframes simo-up{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}.simo-up{animation:simo-up .9s ease-in-out infinite}@keyframes simo-conf{0%{opacity:0;transform:translateY(-3px)}30%,70%{opacity:1}100%{opacity:0;transform:translateY(5px)}}.simo-conf{animation:simo-conf 1.8s ease-in-out infinite}`;
  } else if (pose === 'seal') {
    eyes = eyesHappy;
    arms = `${armL}${arm('M52 57q8-2 10-8', 62, 49.500)}<g class="simo-stamp"><rect x="59.500" y="31" width="7" height="12" rx="2.400" fill="${B.wood}" stroke="${prop}" stroke-width="1.800"/><rect x="56.500" y="42" width="13" height="6.500" rx="1.800" fill="${B.seal}" stroke="${prop}" stroke-width="1.800"/></g>`;
    css = `@keyframes simo-stamp{0%,55%,100%{transform:translateY(0)}70%{transform:translateY(4px)}80%{transform:translateY(0)}}.simo-stamp{animation:simo-stamp 2.2s ease-in-out infinite}`;
  } else if (pose === 'law') {
    arms = `${armL}${arm('M52 57q14-3 18-14', 70, 43)}<g class="simo-scales" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M70 40V15" stroke="${prop}" stroke-width="2.400"/><path d="M63 18h14" stroke="${prop}" stroke-width="2.400"/><circle cx="70" cy="15" r="2" fill="${B.sun}" stroke="${prop}" stroke-width="1.500"/><path d="M63 18l-3 6.500M63 18l3 6.500M77 18l-3 6.500M77 18l2.600 6.500" stroke="${prop}" stroke-width="1.100"/><path d="M59.300 24.500h7.400q-3.700 4.800-7.400 0Z" fill="${B.sun}" stroke="${prop}" stroke-width="1.500"/><path d="M72.600 24.500h7.200q-3.600 4.800-7.200 0Z" fill="${B.sun}" stroke="${prop}" stroke-width="1.500"/></g>`;
    css = `@keyframes simo-scales{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}.simo-scales{animation:simo-scales 3s ease-in-out infinite;transform-origin:70px 40px}`;
  } else if (pose === 'brush') {
    eyes = eyesHappy;
    arms = `${armL}<g class="simo-brush"><path d="M62.500 55L73 30" stroke="${B.wood}" stroke-width="3.400" stroke-linecap="round"/><path d="M72 32.500l1-2.500" stroke="${B.seal}" stroke-width="3.600" stroke-linecap="round"/><path d="M64.300 53l-3.500-1.500q-3 5.500-2.300 11q4.500-3.400 5.800-9.500Z" fill="${ink}" stroke="${prop}" stroke-width="1.100" stroke-linejoin="round"/></g>${arm('M52 58q6 0 9-4', 61.500, 54)}`;
    css = `@keyframes simo-brush{0%,100%{transform:rotate(0)}50%{transform:rotate(-7deg)}}.simo-brush{animation:simo-brush 2.4s ease-in-out infinite;transform-origin:62px 54px}`;
  }
  if (pose === 'worry') {
    mouth = `<path d="M36.500 43.500q1.700-2 3.500 0t3.500 0" fill="none" stroke="${ink}" stroke-width="1.800" stroke-linecap="round"/>`;
    arms = `${armL}${arm('M52 59q5-3 2-9', 54, 49)}`;
    extra = `<path d="M28.500 28.500l6-1.800M51.500 28.500l-6-1.800" stroke="${ink}" stroke-width="1.700" stroke-linecap="round"/><g class="simo-drop"><path d="M63 24q3 4.500 0 6.500q-3-2 0-6.500Z" fill="${B.sky}" stroke="${prop}" stroke-width="1.200" stroke-linejoin="round"/></g>`;
    css = `@keyframes simo-drop{0%{opacity:0;transform:translateY(-3px)}30%,70%{opacity:1}100%{opacity:0;transform:translateY(5px)}}.simo-drop{animation:simo-drop 1.8s ease-in infinite}`;
  } else if (pose === 'tea') {
    eyes = eyesHappy;
    arms = `${armL}${arm('M52 58q6 0 9-4', 61, 54)}<path d="M61.500 47h10v5q0 4-5 4t-5-4Z" fill="${B.cream}" stroke="${prop}" stroke-width="1.700" stroke-linejoin="round"/><path d="M71.500 48.500q3.500 0 3.500 2.500t-3.500 2.500" fill="none" stroke="${prop}" stroke-width="1.500"/><path d="M62.500 49.500h8" stroke="${B.sage}" stroke-width="2"/><g class="simo-steam" fill="none" stroke="${prop}" stroke-width="1.400" stroke-linecap="round" opacity=".7"><path d="M64.500 44q-1.500-2 0-4t0-4"/><path d="M68.500 44q-1.500-2 0-4t0-4"/></g>`;
    css = `@keyframes simo-steam{0%{opacity:0;transform:translateY(2px)}50%{opacity:.8}100%{opacity:0;transform:translateY(-3px)}}.simo-steam{animation:simo-steam 2.4s ease-in-out infinite}`;
  } else if (pose === 'lantern') {
    eyes = eyesHappy;
    arms = `${armL}${arm('M52 57q10-3 14-12', 66, 44.500)}<g class="simo-swing"><path d="M68 44v-22" stroke="${B.wood}" stroke-width="2" stroke-linecap="round"/><path d="M68 22h6v5" fill="none" stroke="${B.wood}" stroke-width="1.600" stroke-linecap="round"/><rect x="71" y="26.500" width="6" height="2" rx=".8" fill="${B.sun}" stroke="${prop}" stroke-width="1"/><ellipse cx="74" cy="34.500" rx="5.500" ry="6.200" fill="${B.seal}" stroke="${prop}" stroke-width="1.600"/><path d="M74 28.500v12M71 29.500q-2 5 0 10M77 29.500q2 5 0 10" fill="none" stroke="${B.sun}" stroke-width=".9"/><rect x="71" y="40.500" width="6" height="2" rx=".8" fill="${B.sun}" stroke="${prop}" stroke-width="1"/><path d="M74 42.500v5" stroke="${B.seal}" stroke-width="1.600" stroke-linecap="round"/></g>`;
    css = `@keyframes simo-swing{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}.simo-swing{animation:simo-swing 2.6s ease-in-out infinite;transform-origin:68px 44px}`;
  } else if (pose === 'mooncake') {
    eyes = eyesHappy; mouth = grin;
    arms = `${armL}${arm('M52 57q8-2 10-8', 62, 49.500)}<g class="simo-pop"><circle cx="68" cy="40" r="8" fill="${B.wood}" stroke="${prop}" stroke-width="1.800"/><circle cx="68" cy="40" r="5" fill="none" stroke="${prop}" stroke-width="1" opacity=".6"/><path d="M65.500 40h5M68 37.500v5" stroke="${prop}" stroke-width="1.200" stroke-linecap="round" opacity=".7"/></g><circle cx="12" cy="13" r="6" fill="${B.sun}" opacity=".9"/>`;
    css = `@keyframes simo-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}.simo-pop{animation:simo-pop 1.8s ease-in-out infinite;transform-origin:68px 40px}`;
  } else if (pose === 'zongzi') {
    eyes = eyesHappy;
    arms = `${armL}${arm('M52 57q8-2 10-8', 62, 49.500)}<g class="simo-pop"><path d="M68 30l8.500 14h-17Z" fill="${B.sage}" stroke="${prop}" stroke-width="1.800" stroke-linejoin="round"/><path d="M62.500 40h11M65 36h6" stroke="${B.seal}" stroke-width="1.300" stroke-linecap="round"/></g>`;
    css = `@keyframes simo-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}.simo-pop{animation:simo-pop 1.8s ease-in-out infinite;transform-origin:68px 40px}`;
  } else if (pose === 'envelope') {
    eyes = eyesHappy; mouth = grin;
    arms = `${armL}<g class="simo-poke">${arm('M52 58h9', 62, 58)}<rect x="62.500" y="47" width="12" height="16" rx="1.800" fill="${B.seal}" stroke="${prop}" stroke-width="1.700"/><path d="M62.500 51.500q6 3.500 12 0" fill="none" stroke="${B.sun}" stroke-width="1.200"/><circle cx="68.500" cy="56.500" r="2.300" fill="${B.sun}" stroke="${prop}" stroke-width=".9"/></g>`;
    css = `@keyframes simo-poke{0%,100%{transform:translateX(0)}50%{transform:translateX(2.5px)}}.simo-poke{animation:simo-poke 1.4s ease-in-out infinite}`;
  }
  const blossom = `<g transform="translate(55.500 18.500)">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-2.700" r="2.500" fill="${B.blossom}" stroke="${ink}" stroke-width=".8" transform="rotate(${a})"/>`).join('')}<circle r="1.500" fill="${B.sun}" stroke="${ink}" stroke-width=".7"/></g>`;
  const body = `<ellipse cx="40" cy="77.500" rx="18" ry="2.100" fill="${dark ? '#000' : ink}" opacity="${dark ? '.35' : '.1'}"/><g class="simo-me">
    <path d="M19.500 33q0-22 20.500-22t20.500 22v19q0 8.500-6 9.500h-29q-6-1-6-9.500Z" fill="${B.hair}" stroke="${edge}" stroke-width="1.800" stroke-linejoin="round"/>
    <ellipse cx="34" cy="75" rx="4.600" ry="2.500" fill="${B.seal}" stroke="${ink}" stroke-width="1.500"/><ellipse cx="46" cy="75" rx="4.600" ry="2.500" fill="${B.seal}" stroke="${ink}" stroke-width="1.500"/>
    <path d="M26.500 73q-2-14 5.500-21.500h16q7.500 7.500 5.500 21.500q-13.500 3-27 0Z" fill="${B.robe}" stroke="${edge}" stroke-width="1.800" stroke-linejoin="round"/>
    <path d="M40 58v14.500" stroke="${dark ? '#3a4150' : '#3c414b'}" stroke-width="1.200" stroke-linecap="round"/>
    <g transform="rotate(-7 47.500 66.500)"><rect x="44.300" y="63.300" width="6.400" height="6.400" rx="1.400" fill="${B.seal}"/><text x="47.500" y="68.300" text-anchor="middle" font-size="4.800" font-weight="700" fill="${B.cream}" font-family="'Songti SC','STSong','Noto Serif CJK SC','SimSun','PingFang SC','Microsoft YaHei',serif">技</text></g>
    ${arms}
    <path d="M32.500 51.500q7.500 5 15 0l-1.600 5q-5.900 3.200-11.800 0Z" fill="${B.seal}" stroke="${ink}" stroke-width="1.500" stroke-linejoin="round"/>
    <path d="M38.200 56.500l-2.200 8.200 4-1.900 4 1.900-2.200-8.200Z" fill="${B.seal}" stroke="${ink}" stroke-width="1.500" stroke-linejoin="round"/>
    <ellipse cx="40" cy="34" rx="16.500" ry="15.500" fill="${B.skin}" stroke="${ink}" stroke-width="2.200"/>
    <path d="M23.300 32q.7-17.500 16.700-18q16.200.5 16.700 18q-6.200-2.600-10-10.500q-6.700 9.300-23.400 10.500Z" fill="${B.hair}" stroke="${B.hair}" stroke-width="1" stroke-linejoin="round"/>
    <ellipse cx="27.300" cy="41" rx="2.700" ry="1.800" fill="${B.cheek}" opacity=".85"/><ellipse cx="52.700" cy="41" rx="2.700" ry="1.800" fill="${B.cheek}" opacity=".85"/>
    ${eyes}
    <circle cx="33" cy="35.500" r="5.700" fill="#fff" fill-opacity=".18" stroke="${B.rim}" stroke-width="1.500"/><circle cx="47" cy="35.500" r="5.700" fill="#fff" fill-opacity=".18" stroke="${B.rim}" stroke-width="1.500"/><path d="M38.700 35q1.300-1.300 2.600 0" fill="none" stroke="${B.rim}" stroke-width="1.500" stroke-linecap="round"/>
    ${mouth}
    <path d="M27.500 21q4.500-6.500 12-7" fill="none" stroke="#565d6c" stroke-width="1.500" stroke-linecap="round"/>
    ${blossom}
    ${extra}</g>`.replace(/(\d)\.(\d)00\b/g, '$1.$2');
  const base = `@keyframes simo-hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}.simo-me{animation:simo-hop 2.4s ease-in-out infinite}@keyframes simo-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}.simo-eye{animation:simo-blink 4s infinite;transform-box:fill-box;transform-origin:center}`;
  const still = `@media (prefers-reduced-motion: reduce){[class^="simo-"]{animation:none!important;opacity:1!important}}`;
  return { css: animate ? base + css + still : '', body, label: `Simo, a small cartoon lawyer in a black robe and red scarf with round glasses, ${POSES[pose]}` };
}
export function simoSvg(pose = 'wave', theme = 'light', { size = 80, animate = true } = {}) {
  const p = simoParts(pose, theme, { animate });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 80 80" role="img" aria-label="${esc(p.label)}">
  ${p.css ? `<style>${p.css}</style>` : ''}
  ${p.body}
</svg>
`;
}
