const hexOf = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function check() {
  const file = $('file').files[0], sealFile = $('seal').files[0]; const out = clear($('result'));
  const say = (pose, head, lines) => { face(pose); out.append(el('h2', { text: head })); for (const l of lines) out.append(el('p', { text: l })); };
  if (!file || !sealFile) return say('think', 'Choose both files', ['The paper, and the .simo-seal.json that came with it.']);
  let d; try { d = JSON.parse(await sealFile.text()); } catch { return say('worry', 'Not valid', ['The seal could not be read.']); }
  const { public_key, signature, ...payload } = d;
  if (payload.schema !== 'simo/seal/1') return say('worry', 'Not valid', ['That is not a Simo seal.']);
  if (!(crypto.subtle && crypto.subtle.verify)) return say('think', 'This browser cannot check a signature', ['Use: node scripts/simo-world.mjs verify <file>']);
  let good = false;
  try {
    const der = Uint8Array.from(atob(String(public_key).replace(/-----[^-]+-----|\s/g, '')), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('spki', der, { name: 'Ed25519' }, false, ['verify']);
    good = await crypto.subtle.verify({ name: 'Ed25519' }, key, Uint8Array.from(atob(String(signature)), (c) => c.charCodeAt(0)), new TextEncoder().encode(canonical(payload)));
  } catch (x) { return say('think', 'This browser could not check the signature', ['Some browsers do not yet support this kind of key. Use: node scripts/simo-world.mjs verify <file>']); }
  if (!good) return say('worry', 'Not valid', ['The seal was changed after it was signed.']);
  if (hexOf(await crypto.subtle.digest('SHA-256', await file.arrayBuffer())) !== payload.subject_sha256) return say('worry', 'Not valid', ['The file has changed since it was sealed, or this is a different file.']);
  say('tick', 'Valid', ['Sealed by ' + (payload.signer || 'an unnamed key') + ' at ' + payload.sealed_at + '.', ...payload.checks.map((c) => c.name + ': ' + (c.found_something ? 'found something' : 'found nothing')), 'This says the checks ran on this exact file. It does not say the file is right, and anyone can make a key: ask the signer for theirs and compare.']);
}
$('go').addEventListener('click', check);
