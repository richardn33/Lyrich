/* What Claude gave the page, done by the browser instead: saving files and listening for words.
   Loaded before the main script. Also keeps the screen awake and registers the offline copy.

   Listening runs inside the app (Vosk, in voice/). The phone's own voice typing is not used: on Android it beeps,
   stops at every pause and starts again. The recogniser is told the words of the open song, so it only has to choose between those. */
(() => {
  const cb = { partial: [], final: [], state: [], loading: [] };
  const tell = (k, v) => cb[k].forEach(f => f(v));
  const MODEL = new URL("voice/model-en.tar.gz", location.href).href, SIZE = 41184862;
  let words = [], modelP = null, run = 0, live = null;

  const script = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("script")); }; document.head.append(s); });
  // Fetched once into its own cache, with a percentage. sw.js hands it to the recogniser, also with no signal
  async function fetchModel() {
    if (!window.caches) return;
    const c = await caches.open("voice-1");
    if (await c.match(MODEL)) return;
    const r = await fetch(MODEL);
    if (!r.ok) throw new Error("model " + r.status);
    const rd = r.body.getReader(), parts = [];
    let n = 0, shown = -1;
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      parts.push(value); n += value.length;
      const p = Math.min(99, Math.floor(n / SIZE * 100));
      if (p !== shown) { shown = p; tell("loading", { text: "Getting the listener ready, first time only: " + p + "% of 40 MB" }); }
    }
    if (n < SIZE) throw new Error("model cut short");
    await c.put(MODEL, new Response(new Blob(parts, { type: "application/gzip" })));
  }
  const retry = async f => { try { return await f(); } catch (e) { await new Promise(r => setTimeout(r, 1500)); return f(); } };
  function getModel() {
    return modelP || (modelP = (async () => {
      tell("loading", { text: "Getting the listener ready..." });
      await Promise.all([window.Vosk || retry(() => script("voice/vosk.js")), retry(fetchModel)]);
      tell("loading", { text: "Starting the listener..." });
      return Vosk.createModel(MODEL, -1);
    })().catch(e => { modelP = null; throw Object.assign(new Error("listener"), { code: "listener" }); }));
  }
  const clean = l => l.toLowerCase().replace(/[\u2018\u2019`]/g, "'").replace(/[^a-z' ]/g, " ").split(/\s+/).map(w => w.replace(/^'+|'+$/g, "")).filter(Boolean);
  function grammar() {
    const g = new Set();
    const L = words.map(clean).filter(w => w.length);
    // each line also joined to the next, so the first word of a line is expected straight after the last one
    L.forEach((w, i) => { g.add(w.join(" ")); if (L[i + 1]) g.add([...w, ...L[i + 1]].join(" ")); w.forEach(x => g.add(x)); });
    return g.size ? JSON.stringify([...g, "[unk]"]) : undefined;
  }
  const TAP = "registerProcessor('tap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}process(i){const c=i[0][0];if(c)for(let k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===2048){this.port.postMessage(this.b);this.b=new Float32Array(2048);this.n=0}}return true}})";

  function close(s) {
    s.stream && s.stream.getTracks().forEach(t => t.stop());
    s.ctx && s.ctx.state !== "closed" && s.ctx.close().catch(() => {});
    if (s.rec) try { s.rec.remove(); } catch (e) {}
  }
  const dictation = navigator.mediaDevices && window.WebAssembly && window.AudioWorkletNode && {
    setLines: l => { words = l; },
    prepare: () => getModel(),
    async start() {
      const me = ++run, s = {}, gone = () => me !== run;
      if (live) { close(live); live = null; }
      try {
        // the microphone first: the browser asks while the tap is fresh
        s.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
        if (gone()) return close(s), false;
        s.ctx = new AudioContext({ sampleRate: 16000 });
        s.ctx.resume();
        const model = await getModel();
        if (gone()) return close(s), false;
        const src = s.ctx.createMediaStreamSource(s.stream), u = URL.createObjectURL(new Blob([TAP], { type: "text/javascript" }));
        await s.ctx.audioWorklet.addModule(u); URL.revokeObjectURL(u);
        if (gone()) return close(s), false;
        const g = grammar(), rate = s.ctx.sampleRate;
        s.rec = g ? new model.KaldiRecognizer(rate, g) : new model.KaldiRecognizer(rate);
        const tidy = t => t.replace(/\[unk\]/g, " ").replace(/\s+/g, " ").trim();
        let last = "";
        s.rec.on("partialresult", m => { const t = tidy(m.result.partial || ""); if (!gone() && t !== last) { last = t; tell("partial", { text: t }); } });
        s.rec.on("result", m => { const t = tidy(m.result.text || ""); last = ""; if (!gone() && t) tell("final", { text: t }); });
        const n = new AudioWorkletNode(s.ctx, "tap");
        n.port.onmessage = e => { if (!gone()) s.rec.acceptWaveformFloat(e.data, rate); };
        src.connect(n); n.connect(s.ctx.destination);
        s.stream.getAudioTracks()[0].onended = () => { if (!gone()) { run++; live = null; close(s); tell("state", { state: "idle" }); } };
        live = s;
        return true;
      } catch (e) {
        close(s);
        if (gone()) return false;
        throw e.code === "listener" ? e : Object.assign(new Error("mic"), { code: e.name });
      }
    },
    async stop() { run++; const s = live; live = null; if (s) close(s); },
    onPartial: f => cb.partial.push(f), onFinal: f => cb.final.push(f), onState: f => cb.state.push(f), onLoading: f => cb.loading.push(f),
  };
  const downloads = {
    save: async ({ filename, data }) => {
      const a = document.createElement("a"), u = URL.createObjectURL(new Blob([data], { type: "text/plain" }));
      a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 10000);
    },
  };
  window.claude = { use: async n => (n === "dictation" ? dictation : n === "downloads" ? downloads : null) || null };

  let lock = null;
  const awake = async () => {
    if (!navigator.wakeLock || document.hidden || (lock && !lock.released)) return;
    try { lock = await navigator.wakeLock.request("screen"); } catch (e) {}
  };
  addEventListener("pointerdown", awake); document.addEventListener("visibilitychange", awake); awake();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
