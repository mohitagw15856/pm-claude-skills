#!/usr/bin/env node
// Sign an output so a later reader can tell who put their name to it and that it
// has not changed since. The signature covers the output's hash and, where there is
// one, the receipt that says which skill, model and papers produced it
// (scripts/run-matter.mjs writes receipts). Ed25519, from Node's own crypto.
//
//   node scripts/sign-output.mjs keygen [--key-dir ~/.pm-skills/keys] --name "A. Person"
//   node scripts/sign-output.mjs sign   <output.md> [--receipt <receipt.json>] [--key-dir ...]
//   node scripts/sign-output.mjs verify <output.md> [--pub <public.pem>]
//   node scripts/sign-output.mjs --selftest
//
// What a good signature shows: this file is byte for byte what the holder of that
// key signed. What it does not show: that the content is right, or who the key
// holder is. Compare the key's fingerprint with one the signer gave you directly.
// The private key never leaves the key folder and must not be committed.
import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, chmodSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { createHash, generateKeyPairSync, sign as edSign, verify as edVerify, createPublicKey, createPrivateKey } from 'node:crypto';

const sha = (x) => createHash('sha256').update(x).digest('hex');
export const fingerprint = (pubPem) => sha(createPublicKey(pubPem).export({ type: 'spki', format: 'der' })).slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ');
const canonical = (o) => JSON.stringify(Object.keys(o).sort().reduce((a, k) => { a[k] = o[k]; return a; }, {}));

export function keygen(dir, name) {
  if (!name || !name.trim()) throw new Error('Say whose key this is (--name).');
  mkdirSync(dir, { recursive: true });
  if (existsSync(join(dir, 'signing-key.pem'))) throw new Error(`A key already exists in ${dir}. Move it away first; a key is never overwritten.`);
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const pub = publicKey.export({ type: 'spki', format: 'pem' });
  writeFileSync(join(dir, 'signing-key.pem'), privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
  try { chmodSync(join(dir, 'signing-key.pem'), 0o600); } catch { /* not every file system has modes */ }
  writeFileSync(join(dir, 'signing-key.pub.pem'), pub);
  writeFileSync(join(dir, 'signer.txt'), name.trim() + '\n');
  return fingerprint(pub);
}
export function signFile(outFile, dir, { receiptFile = '', now = new Date() } = {}) {
  const priv = createPrivateKey(readFileSync(join(dir, 'signing-key.pem')));
  const pub = readFileSync(join(dir, 'signing-key.pub.pem'), 'utf8');
  const payload = { schema: 'pm-skills/output-signature/1', output_sha256: sha(readFileSync(outFile)), receipt_sha256: receiptFile ? sha(readFileSync(receiptFile)) : null, signer: existsSync(join(dir, 'signer.txt')) ? readFileSync(join(dir, 'signer.txt'), 'utf8').trim() : '', signed_at: now.toISOString() };
  const doc = { ...payload, public_key: pub, key_fingerprint: fingerprint(pub), signature: edSign(null, Buffer.from(canonical(payload)), priv).toString('base64') };
  writeFileSync(outFile + '.sig.json', JSON.stringify(doc, null, 2) + '\n');
  return doc;
}
export function verifyFile(outFile, { pubFile = '', receiptFile = '' } = {}) {
  const sigFile = outFile + '.sig.json';
  if (!existsSync(sigFile)) return { ok: false, why: 'no signature file beside the output' };
  const d = JSON.parse(readFileSync(sigFile, 'utf8'));
  const { public_key, key_fingerprint, signature, ...payload } = d;
  if (!edVerify(null, Buffer.from(canonical(payload)), createPublicKey(public_key), Buffer.from(signature, 'base64'))) return { ok: false, why: 'the signature does not match its own record' };
  if (sha(readFileSync(outFile)) !== payload.output_sha256) return { ok: false, why: 'the output has changed since it was signed' };
  if (receiptFile && payload.receipt_sha256 !== sha(readFileSync(receiptFile))) return { ok: false, why: 'the receipt is not the one that was signed' };
  const fp = fingerprint(public_key);
  if (pubFile && fingerprint(readFileSync(pubFile, 'utf8')) !== fp) return { ok: false, why: 'signed with a different key from the one you gave' };
  return { ok: true, signer: payload.signer, signed_at: payload.signed_at, fingerprint: fp, key_checked: !!pubFile, receipt_covered: !!payload.receipt_sha256 };
}

function selftest() {
  const tmp = mkdtempSync(join(tmpdir(), 'sign-'));
  const fails = (fn) => { try { fn(); return false; } catch { return true; } };
  try {
    const k1 = join(tmp, 'k1'), k2 = join(tmp, 'k2'), out = join(tmp, 'o.md'), rec = join(tmp, 'r.json');
    keygen(k1, 'A. Person'); keygen(k2, 'B. Other');
    writeFileSync(out, 'advice'); writeFileSync(rec, '{"skill":"x"}');
    signFile(out, k1, { receiptFile: rec });
    const good = verifyFile(out, { pubFile: join(k1, 'signing-key.pub.pem'), receiptFile: rec });
    const wrongKey = verifyFile(out, { pubFile: join(k2, 'signing-key.pub.pem') });
    writeFileSync(rec, '{"skill":"y"}'); const wrongReceipt = verifyFile(out, { receiptFile: rec });
    const sig = JSON.parse(readFileSync(out + '.sig.json', 'utf8'));
    writeFileSync(out + '.sig.json', JSON.stringify({ ...sig, signer: 'Someone Else' })); const forged = verifyFile(out);
    writeFileSync(out + '.sig.json', JSON.stringify(sig)); writeFileSync(out, 'advice, edited'); const edited = verifyFile(out);
    const ok = [
      good.ok && good.signer === 'A. Person' && good.key_checked && good.receipt_covered,
      !wrongKey.ok && /different key/.test(wrongKey.why), !wrongReceipt.ok, !forged.ok && /own record/.test(forged.why), !edited.ok && /changed/.test(edited.why),
      fails(() => keygen(k1, 'again')) && fails(() => keygen(join(tmp, 'k3'), '')) && !verifyFile(join(tmp, 'none.md')).ok,
      !sig.signature.includes('PRIVATE') && !JSON.stringify(sig).includes('PRIVATE KEY'),
    ];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`sign-output selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`sign-output selftest: ${ok.length} checks passed`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && process.argv[1].endsWith('sign-output.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  const dir = resolve((arg('key-dir') || join(homedir(), '.pm-skills', 'keys')).replace(/^~(?=\/)/, homedir()));
  try {
    if (argv.includes('--selftest')) selftest();
    else if (argv[0] === 'keygen') console.log(`Key written to ${dir}\nFingerprint: ${keygen(dir, arg('name'))}\nGive the fingerprint to readers by a route other than the files you sign.`);
    else if (argv[0] === 'sign' && argv[1]) { const d = signFile(resolve(argv[1]), dir, { receiptFile: arg('receipt') }); console.log(`Signed by ${d.signer || 'the key holder'} (${d.key_fingerprint}) -> ${argv[1]}.sig.json`); }
    else if (argv[0] === 'verify' && argv[1]) {
      const r = verifyFile(resolve(argv[1]), { pubFile: arg('pub'), receiptFile: arg('receipt') });
      if (!r.ok) { console.error(`NOT VERIFIED: ${r.why}`); process.exit(1); }
      console.log(`Unchanged since it was signed on ${r.signed_at.slice(0, 10)}${r.signer ? ` by "${r.signer}"` : ''}.\nKey fingerprint: ${r.fingerprint}${r.key_checked ? ' (matches the key you gave)' : ' (not compared with a key you trust: pass --pub, or check the fingerprint with the signer)'}`);
    } else { console.error('Use: keygen, sign <file> or verify <file>. See the top of scripts/sign-output.mjs.'); process.exit(2); }
  } catch (e) { console.error(e.message); process.exit(1); }
}
