// Gives the page the same "room" it has on claude.ai, over this server's WebSocket.
{
  const peers = new Map(), hear = [], link = [];
  let mine = {}, ws = null, up = false, wait = 1000;
  const tell = () => hear.forEach(f => f({ peers: [...peers.values()] }));
  const state = v => { up = v; link.forEach(f => f(v)); };
  const put = ([id, p]) => peers.set(id, { peer: id, sameTab: false, isMe: false, kind: 'viewer', presence: p, updatedAt: Date.now() });
  const send = () => { if (ws?.readyState === 1) ws.send(JSON.stringify(mine)); };
  const open = () => {
    const s = ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/ws');
    s.onopen = () => { wait = 1000; send(); state(true); };
    s.onmessage = e => { const m = JSON.parse(e.data); if (m.all) { peers.clear(); peers.set(m.you, { peer: m.you, sameTab: true, isMe: true, kind: 'viewer', presence: {}, updatedAt: Date.now() }); m.all.forEach(put); } m.set?.forEach(put); m.off?.forEach(i => peers.delete(i)); tell(); };
    s.onclose = () => { if (up) state(false); setTimeout(open, wait); wait = Math.min(wait * 1.7, 10000); };
  };
  open();
  const room = {
    async presence(patch) { for (const k in patch) patch[k] === null ? delete mine[k] : mine[k] = patch[k]; send(); },
    onPeers(f) { hear.push(f); f({ peers: [...peers.values()] }); },
    onConnection(f) { link.push(f); if (up) f(true); },
  };
  window.claude = { use: async n => n === 'room' ? room : null };
  addEventListener('DOMContentLoaded', () => {
    const slot = document.querySelector('claude-share'), b = document.createElement('button');
    b.type = 'button'; b.id = 'invite'; b.textContent = 'ชวนเพื่อน';
    b.onclick = async () => {
      const url = location.origin + '/';
      try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ title: 'เหมียวโฮ่ง', url }); await navigator.clipboard.writeText(url); b.textContent = 'คัดลอกแล้ว'; }
      catch (e) { if (e.name === 'AbortError') return; b.textContent = location.host; }
      setTimeout(() => b.textContent = 'ชวนเพื่อน', 3000);
    };
    slot.append(b);
  });
}
