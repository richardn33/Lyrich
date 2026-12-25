/* Live lyrics for the audience. The words go, encrypted, through free public message relays to anyone who has the link.
   The link holds the key, so the relays can't read them. Each message is signed, so someone with the link can't send words of their own.
   All relays are used at once: if one fails, another carries on. One is on port 443, for strict Wi-Fi. */
window.Live = (() => {
  const RELAYS = window.LIVE_RELAYS || ["wss://broker.hivemq.com:8884/mqtt", "wss://broker.emqx.io:8084/mqtt", "wss://mqtt.eclipseprojects.io:443/mqtt", "wss://test.mosquitto.org:8081/mqtt", "wss://public:public@public.cloud.shiftr.io", "wss://broker-cn.emqx.io:8084/mqtt"];
  const te = new TextEncoder(), td = new TextDecoder(), sub = crypto.subtle;
  const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const join = (...p) => { const o = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let i = 0; p.forEach(x => { o.set(x, i); i += x.length; }); return o; };
  const sha = async u => new Uint8Array(await sub.digest("SHA-256", u));
  const EC = { name: "ECDSA", namedCurve: "P-256" }, SIG = { name: "ECDSA", hash: "SHA-256" };

  // Just enough MQTT 3.1.1 over a WebSocket: connect, subscribe, publish, ping
  const nameOf = u => { const h = new URL(u).hostname; return /hivemq/.test(h) ? "HiveMQ" : /emqx-?cn|-cn\.emqx/.test(h) ? "EMQX 2" : /emqx/.test(h) ? "EMQX" : /eclipse/.test(h) ? "Eclipse" : /mosquitto/.test(h) ? "Mosquitto" : /shiftr/.test(h) ? "Shiftr" : h + ":" + new URL(u).port; };
  function relay(full, { onMsg, topics = [], onState }) {
    const at = new URL(full), user = at.username, pass = at.password; at.username = at.password = ""; const url = at.href; // a public login, where a relay asks for one
    let ws, ok = false, dead = false, wait = 1000, timer, ping, seen = 0;
    const str = s => { const b = te.encode(s); return join([b.length >> 8, b.length & 255], b); };
    const pack = (head, body) => { const l = []; let n = body.length; do { let d = n % 128; n = Math.floor(n / 128); l.push(n ? d | 128 : d); } while (n); return join([head], l, body); };
    const send = u => { try { ws.send(u); } catch (e) {} };
    const set = v => { if (ok !== v) { ok = v; onState && onState(); } };
    function open() {
      clearTimeout(timer); if (dead) return;
      let buf = new Uint8Array(0); const me = ws = new WebSocket(url, "mqtt");
      ws.binaryType = "arraybuffer"; seen = Date.now();
      const slow = setTimeout(() => { if (!ok && ws === me) me.close(); }, 9000);
      ws.onopen = () => send(pack(0x10, join(str("MQTT"), [4, user ? 0xC2 : 2, 0, 40], str("ly" + b64(crypto.getRandomValues(new Uint8Array(12))).replace(/[-_]/g, "x")), ...(user ? [str(user), str(pass)] : []))));
      ws.onmessage = e => {
        seen = Date.now(); buf = join(buf, new Uint8Array(e.data));
        for (;;) {
          let n = 0, m = 1, i = 1; if (buf.length < 2) return;
          for (; ;) { if (i >= buf.length) return; const d = buf[i++]; n += (d & 127) * m; m *= 128; if (!(d & 128)) break; }
          if (buf.length < i + n) return;
          const type = buf[0] >> 4, q = (buf[0] >> 1) & 3, b = buf.slice(i, i + n); buf = buf.slice(i + n);
          if (type === 2) {
            if (b[1]) { me.close(); return; }
            wait = 1000; if (topics.length) send(pack(0x82, join([0, 1], ...topics.map(t => join(str(t), [0])))));
            set(true);
          } else if (type === 3) { const t = (b[0] << 8) + b[1]; onMsg && onMsg(td.decode(b.slice(2, 2 + t)), b.slice(2 + t + (q ? 2 : 0))); }
        }
      };
      ws.onclose = () => { clearTimeout(slow); if (ws !== me) return; set(false); if (!dead) { clearTimeout(timer); timer = setTimeout(open, wait * (.7 + Math.random() * .6)); wait = Math.min(wait * 2, 10000); } };
    }
    ping = setInterval(() => { if (ok) { if (Date.now() - seen > 55000) ws.close(); else send(new Uint8Array([0xC0, 0])); } }, 20000);
    const nudge = () => { if (!ok && !dead && !document.hidden && (!ws || ws.readyState > 1)) { wait = 1000; open(); } };
    addEventListener("online", nudge); document.addEventListener("visibilitychange", nudge);
    open();
    return { get ok() { return ok; }, pub: (t, u, keep) => ok && send(pack(0x30 | (keep ? 1 : 0), join(str(t), u))), close() { dead = true; clearInterval(ping); clearTimeout(timer); if (ws) { if (ok) send(new Uint8Array([0xE0, 0])); ws.close(); } set(false); } };
  }
  const keysOf = async k => ({ aes: await sub.importKey("raw", (await sha(join(te.encode("key"), k))).slice(0, 16), "AES-GCM", false, ["encrypt", "decrypt"]), room: "lyrich/" + b64((await sha(join(te.encode("room"), k))).slice(0, 12)) });

  // A room is made once and kept, so a printed QR code goes on working
  async function newRoom() {
    const p = await sub.generateKey(EC, true, ["sign", "verify"]), k = crypto.getRandomValues(new Uint8Array(12));
    const pub = new Uint8Array(await sub.exportKey("raw", p.publicKey));
    return { code: b64(join(k, (await sha(pub)).slice(0, 12))), pub: b64(pub), prv: await sub.exportKey("jwk", p.privateKey) };
  }
  async function host(room, onState) {
    const { aes, room: r } = await keysOf(un64(room.code).slice(0, 12)), prv = await sub.importKey("jwk", room.prv, EC, false, ["sign"]), pub = un64(room.pub);
    const last = {}; let n = 0, q = Promise.resolve();
    const all = RELAYS.map(u => { const x = relay(u, { onState: () => { if (x && x.ok) for (const k in last) x.pub(r + "/" + k, last[k], true); onState && onState(); } }); return x; });
    const send = (kind, data) => q = q.then(async () => {
      n = Math.max(n + 1, Date.now());
      const iv = crypto.getRandomValues(new Uint8Array(12)), body = te.encode(JSON.stringify({ ...data, n, kind }));
      const sig = new Uint8Array(await sub.sign(SIG, prv, body)), box = new Uint8Array(await sub.encrypt({ name: "AES-GCM", iv }, aes, join(pub, sig, body)));
      last[kind] = join(iv, box); all.forEach(x => x.pub(r + "/" + kind, last[kind], true));
    }).catch(() => {});
    // for anyone who joined late through a relay that does not keep the last message
    const again = kind => q = q.then(() => { if (last[kind]) all.forEach(x => x.pub(r + "/" + kind, last[kind], true)); });
    return { send, again, names: () => all.map((x, i) => [nameOf(RELAYS[i]), x.ok]), of: RELAYS.length, up: () => all.filter(x => x.ok).length, async stop() { await send("pos", { end: 1 }); await new Promise(z => setTimeout(z, 300)); all.forEach(x => { x.pub(r + "/song", new Uint8Array(0), true); if (last.wt) x.pub(r + "/wt", new Uint8Array(0), true); x.close(); }); } };
  }
  async function watch(code, on, onState) {
    const raw = un64(code); if (raw.length !== 24) throw new Error("link");
    const { aes, room: r } = await keysOf(raw.slice(0, 12)), fp = b64(raw.slice(12)), newest = {}; let q = Promise.resolve();
    const all = RELAYS.map(u => relay(u, { topics: [r + "/song", r + "/pos", r + "/wt"], onState: () => onState && onState(), onMsg: (t, u8) => { if (u8.length < 150) return; q = q.then(async () => {
      const p = new Uint8Array(await sub.decrypt({ name: "AES-GCM", iv: u8.slice(0, 12) }, aes, u8.slice(12))), pub = p.slice(0, 65), body = p.slice(129);
      if (b64((await sha(pub)).slice(0, 12)) !== fp) return;
      if (!await sub.verify(SIG, await sub.importKey("raw", pub, EC, false, ["verify"]), p.slice(65, 129), body)) return;
      const d = JSON.parse(td.decode(body)); if (d.n <= (newest[d.kind] || 0)) return; newest[d.kind] = d.n; on(d);
    }).catch(() => {}); } }));
    return { up: () => all.filter(x => x.ok).length };
  }
  /* A class's letter box, for Songlodge. A child sends their initials and their beaver, locked with the class code. It waits at the relays until the teacher's page takes it out.
     The slow key makes a short code hard to guess. The name of the box comes from the same slow sum, so it gives nothing away */
  const boxes = {};
  const boxOf = code => boxes[code] = boxes[code] || (async () => {
    const k = await sub.importKey("raw", te.encode(code), "PBKDF2", false, ["deriveBits"]), u = new Uint8Array(await sub.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: te.encode("songlodge class box 1"), iterations: 600000 }, k, 224));
    const aes = await sub.importKey("raw", u.slice(0, 16), "AES-GCM", false, ["encrypt", "decrypt"]);
    return { room: "songlodge/" + b64(u.slice(16)), lock: async d => { const iv = crypto.getRandomValues(new Uint8Array(12)); return join(iv, new Uint8Array(await sub.encrypt({ name: "AES-GCM", iv }, aes, te.encode(JSON.stringify(d))))); }, open: async u8 => JSON.parse(td.decode(await sub.decrypt({ name: "AES-GCM", iv: u8.slice(0, 12) }, aes, u8.slice(12)))) };
  })();
  // the teacher's side: on(id, data) for each letter. take(id) empties it from every relay and tells the child
  async function inbox(code, name, on, onState) {
    const B = await boxOf(code), hello = await B.lock({ name }), none = new Uint8Array(0);
    const all = RELAYS.map(u => { const x = relay(u, { topics: [B.room + "/in/+"], onState: () => { if (x && x.ok) x.pub(B.room + "/on", hello, true); onState && onState(); }, onMsg: (t, u8) => { if (u8.length < 30 || u8.length > 2000) return; const id = t.split("/").pop(); if (/^[\w-]{6,40}$/.test(id)) B.open(u8).then(d => on(id, d)).catch(() => {}); } }); return x; });
    return { up: () => all.filter(x => x.ok).length, async take(id) { const ok = await B.lock({ ok: id }); all.forEach(x => { x.pub(B.room + "/in/" + id, none, true); x.pub(B.room + "/ok/" + id, ok); }); }, close(gone) { all.forEach(x => { if (gone) x.pub(B.room + "/on", none, true); }); setTimeout(() => all.forEach(x => x.close()), gone ? 300 : 0); } };
  }
  // the child's side: say("sent"), say("class", name) when the code is a real class, say("got") when the teacher's page has it
  async function post(code, id, data, say) {
    const B = await boxOf(code), letter = await B.lock(data); let got = false, sent = false;
    const all = RELAYS.map(u => { const x = relay(u, { topics: [B.room + "/on", B.room + "/ok/" + id], onState: () => { if (x && x.ok && !got) { x.pub(B.room + "/in/" + id, letter, true); if (!sent) { sent = true; say("sent"); } } }, onMsg: (t, u8) => { if (u8.length < 30) return; B.open(u8).then(d => { if (t.endsWith("/on")) say("class", String(d.name || "").slice(0, 30)); else if (d.ok === id && !got) { got = true; say("got"); } }).catch(() => {}); } }); return x; });
    return { up: () => all.filter(x => x.ok).length, close: () => all.forEach(x => x.close()) };
  }
  return { newRoom, host, watch, inbox, post };
})();
