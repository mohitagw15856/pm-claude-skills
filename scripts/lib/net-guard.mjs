// Network guard for privileged material. Once installed, this process can reach
// only this machine (loopback) plus any host named explicitly by the person
// running it. Every other request is refused before a connection is opened, and
// the refusal is recorded so a run can report what it turned away.
//
// It covers fetch and node:http / node:https (request and get). It does not
// cover raw sockets (node:net, node:dgram) or a child process; nothing in the
// matter runner uses those. Say so when you describe what this guarantees.
import http from 'node:http';
import https from 'node:https';

const strip = (h) => String(h || '').trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');

export function isLoopback(host) {
  const h = strip(host);
  if (!h) return false;
  return h === 'localhost' || h.endsWith('.localhost') || h === '::1' || /^127(?:\.\d{1,3}){3}$/.test(h);
}

// The host of a fetch input or an http.request first argument, or '' when it cannot be read.
export function hostOf(target) {
  try {
    if (typeof target === 'string') return strip(new URL(target).hostname);
    if (target instanceof URL) return strip(target.hostname);
    if (target && typeof target === 'object') {
      if (typeof target.url === 'string') return strip(new URL(target.url).hostname);
      const h = target.hostname || target.host;
      if (h) return strip(String(h).replace(/:\d+$/, ''));
    }
  } catch { /* fall through */ }
  return '';
}

export function makePolicy(allow = []) {
  const extra = new Set(allow.map(strip).filter(Boolean));
  return (host) => { const h = strip(host); return isLoopback(h) || extra.has(h); };
}

export function installGuard({ allow = [] } = {}) {
  const allowed = makePolicy(allow);
  const blocked = [];
  const refuse = (target) => {
    const host = hostOf(target) || '(unreadable address)';
    blocked.push(host);
    const e = new Error(`Privileged mode: refused to contact ${host}. Only this machine is allowed${allow.length ? ` (plus ${allow.join(', ')})` : ''}.`);
    e.code = 'EPRIVILEGED';
    return e;
  };
  const real = { fetch: globalThis.fetch, hr: http.request, hg: http.get, sr: https.request, sg: https.get };
  globalThis.fetch = async (input, init) => {
    if (!allowed(hostOf(input))) throw refuse(input);
    return real.fetch(input, init);
  };
  const wrap = (fn) => function guarded(target, ...rest) {
    if (!allowed(hostOf(target))) throw refuse(target);
    return fn.call(this, target, ...rest);
  };
  http.request = wrap(real.hr); http.get = wrap(real.hg);
  https.request = wrap(real.sr); https.get = wrap(real.sg);
  return {
    blocked,
    allowed,
    restore() {
      globalThis.fetch = real.fetch;
      http.request = real.hr; http.get = real.hg; https.request = real.sr; https.get = real.sg;
    },
  };
}
