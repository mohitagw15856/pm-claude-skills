// Simo in front of your camera. The picture never leaves the device; this page sends nothing.
let n = 0;
function step() { const s = DATA.steps[n % DATA.steps.length]; $('step').textContent = (n % DATA.steps.length + 1) + ' of ' + DATA.steps.length; $('line').textContent = s[1]; $('line-zh').textContent = s[2]; $('simo-face').src = 'simo/' + s[0] + '.svg'; }
$('next').addEventListener('click', () => { n++; step(); });
$('cam').addEventListener('click', async () => {
  try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); $('view').srcObject = s; $('view').hidden = false; $('cam').hidden = true; $('note').textContent = 'The camera is on. Point it at your desk.'; }
  catch { $('note').textContent = 'No camera, or it was not allowed. Simo will stand on the page instead.'; }
});
step();
