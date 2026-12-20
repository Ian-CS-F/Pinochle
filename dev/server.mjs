// Local stand-in for the website and game server: node dev/server.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
for (const f of ['engine.js', 'record.js']) fs.copyFileSync(`${root}/${f}`, `${root}/server/${f}`);
const { handle, UserError } = await import('../server/room.js');
const { plausible } = await import('../server/record.js');
const rooms = new Map(), seen = {};
const copy = (x) => JSON.parse(JSON.stringify(x));
const store = {
  roomAvailable: async () => true,
  insert: async (c, s) => !rooms.has(c) && !!rooms.set(c, { version: 1, state: copy(s) }),
  get: async (c) => (rooms.has(c) ? copy(rooms.get(c)) : null),
  save: async (c, v, s) => rooms.get(c)?.version === v && !!rooms.set(c, { version: v + 1, state: copy(s) }),
  record: async (h) => { if (h) fs.appendFileSync('/tmp/hands.txt', h + '\n'); },
  remove: async (c) => { rooms.delete(c); },
  touch: async (c, s) => { (seen[c] ??= {})[s] = Date.now(); },
  seen: async (c) => seen[c] || {},
};
http.createServer(async (q, r) => {
  if (q.method === 'POST') {
    let b = ''; for await (const d of q) b += d;
    const rq = JSON.parse(b || '{}');
    if (rq.op === 'record') { const ok = rq.hands.filter(plausible); for (const h of ok) await store.record(h); r.end(JSON.stringify({ saved: ok.length })); return; }
    try { const o = await handle(store, JSON.parse(b)); r.end(JSON.stringify(o)); } catch (e) {
      if (!(e instanceof UserError)) console.error(e);
      r.statusCode = 400; r.end(JSON.stringify({ error: e.message }));
    }
    return;
  }
  const f = path.join(root, new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.setHeader('Content-Type', f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8');
  r.end(fs.readFileSync(f));
}).listen(8123);
