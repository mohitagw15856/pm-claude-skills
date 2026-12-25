// Simo, the PM Skills mascot, for a terminal. Plain text, no colour codes, no dependencies.
// Used by the installer's help and by the scripts that speak in her voice.
const FACES = {
  wave: ['(o)-(o)', ' \\_/ ', ' /'], tick: ['(^)-(^)', ' \\_/ ', ' v'], worry: ['(o)-(o)', ' ~~~ ', ' ;'],
  think: ['(o)-(-)', ' --- ', ' ?'], sleep: ['(-)-(-)', '  o  ', ' z'], read: ['(o)-(o)', '  o  ', ' Q'],
};
export const ASCII_POSES = Object.keys(FACES);
export function simoSays(pose, line) {
  const [eyes, mouth, mark] = FACES[pose] || FACES.wave;
  const said = String(line).replace(/[\u0000-\u001f\u007f\u009b]/g, ' ');
  return [
    '    .-"""""-.  *',
    `   /  _   _  \\${mark}`,
    `  |  ${eyes}  |   ${said}`,
    `   \\  ${mouth}  /`,
    '   /`-..V..-\'\\',
    '  /___[技]____\\   Simo 思墨',
  ].join('\n');
}
// One line that moves while something slow runs. Draws only on a terminal; returns a function that stops it.
export function simoProgress(label, stream = process.stderr) {
  if (!stream.isTTY) return () => {};
  const frames = ['(o)-(o) Q  ', '(o)-(o)  Q ', '(-)-(-)   Q', '(o)-(o)  Q ']; let i = 0;
  const t = setInterval(() => { stream.write(`\r  ${frames[i++ % frames.length]} ${label}`); }, 160);
  return () => { clearInterval(t); stream.write('\r' + ' '.repeat(label.length + 16) + '\r'); };
}
