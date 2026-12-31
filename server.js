// เหมียวโฮ่ง: serves the page and relays who is where and what they say.
// Nothing is written to disk; a player's data is gone when they leave.
const http = require('http'), fs = require('fs'), path = require('path'), { WebSocketServer } = require('ws');
const PORT = process.env.PORT || 3000, MAX = 120, IDLE = 30 * 60e3;
const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace('</title>', '</title>\n<script src="/net.js"></script>');
const net = fs.readFileSync(path.join(__dirname, 'net.js'), 'utf8');

const server = http.createServer((q, s) => {
  const send = (code, type, body) => { s.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); s.end(body); };
  const u = q.url.split('?')[0];
  if (u === '/') send(200, 'text/html', page);
  else if (u === '/net.js') send(200, 'text/javascript', net);
  else if (u === '/health') send(200, 'text/plain', 'ok');
  else send(404, 'text/plain', 'ไม่พบหน้านี้');
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 2048, verifyClient: ({ origin, req }) => { try { return !origin || new URL(origin).host === req.headers.host; } catch { return false; } } });
const players = new Map(), dirty = new Set(), gone = new Set();
let next = 1;
const int = (v, max) => Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : 0;
const clean = p => {
  if (!p || typeof p !== 'object' || typeof p.n !== 'string' || !p.n) return {};
  const o = { n: p.n.slice(0, 30), k: int(p.k, 15), x: int(p.x, 1280), y: int(p.y, 960), d: int(p.d, 3), w: p.w ? 1 : 0, z: p.z ? 1 : 0, b: p.b ? 1 : 0 };
  if (p.m && typeof p.m.t === 'string' && Number.isFinite(p.m.i)) o.m = { i: p.m.i, t: p.m.t.slice(0, 120) };
  if (p.s && typeof p.s.to === 'string' && Number.isFinite(p.s.i)) o.s = { i: p.s.i, to: p.s.to.slice(0, 40) };
  return o;
};
wss.on('connection', ws => {
  if (players.size >= MAX) return ws.close(1013, 'full');
  const id = 'p' + next++, me = { ws, p: {}, at: Date.now(), alive: true, tokens: 40, t: Date.now() };
  players.set(id, me);
  ws.send(JSON.stringify({ you: id, all: [...players].filter(([i, v]) => i !== id && v.p.n).map(([i, v]) => [i, v.p]) }));
  ws.on('pong', () => { me.alive = true; });
  ws.on('error', () => {});
  ws.on('message', raw => {
    const now = Date.now(); me.tokens = Math.min(40, me.tokens + (now - me.t) * .025); me.t = now;
    if (--me.tokens < 0) return;
    let p; try { p = clean(JSON.parse(raw)); } catch { return; }
    if (JSON.stringify(p) === JSON.stringify(me.p)) return;
    // falling asleep is not activity
    if (JSON.stringify({ ...p, z: 0 }) !== JSON.stringify({ ...me.p, z: 0 })) me.at = now;
    me.p = p; dirty.add(id);
  });
  ws.on('close', () => { players.delete(id); dirty.delete(id); gone.add(id); });
});
setInterval(() => {
  if (!dirty.size && !gone.size) return;
  const set = [...dirty].map(i => [i, players.get(i).p]), off = [...gone]; dirty.clear(); gone.clear();
  for (const [i, v] of players) {
    const s = set.filter(e => e[0] !== i);
    if ((s.length || off.length) && v.ws.readyState === 1 && v.ws.bufferedAmount < 256e3) v.ws.send(JSON.stringify({ set: s, off }));
  }
}, 60);
setInterval(() => {
  for (const [i, v] of players) {
    if (!v.alive) { v.ws.terminate(); continue; }
    v.alive = false; v.ws.ping();
    if (v.p.n && Date.now() - v.at > IDLE) { v.p = {}; dirty.add(i); }
  }
}, 25e3);
server.listen(PORT, () => console.log('เหมียวโฮ่ง พร้อมเล่นที่ http://localhost:' + PORT));
