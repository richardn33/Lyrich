/* What Claude gave the page, done by the browser instead: saving files and listening for words.
   Loaded before the main script. Also keeps the screen awake and registers the offline copy. */
(() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const android = /Android/i.test(navigator.userAgent);
  const cb = { partial: [], final: [], state: [] };
  const tell = (k, v) => cb[k].forEach(f => f(v));
  let rec = null, want = false, fails = 0;

  function session(ok, no) {
    const r = rec = new SR();
    r.lang = "en-GB"; r.interimResults = true;
    r.continuous = !android; // Chrome on Android repeats words in continuous mode, so listen phrase by phrase
    let seen = 0, last = "";
    r.onstart = () => ok && ok();
    r.onresult = e => {
      if (rec !== r) return;
      fails = 0; last = "";
      for (let i = 0; i < e.results.length; i++) {
        const t = e.results[i][0].transcript.trim();
        if (e.results[i].isFinal) { if (i >= seen) { seen = i + 1; tell("final", { text: t }); } }
        else last += " " + t;
      }
      last = last.trim();
      if (last) tell("partial", { text: last });
    };
    r.onerror = e => {
      if (rec !== r) return;
      if (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture") {
        want = false; if (no) no({ code: e.error });
      } else if (e.error !== "no-speech" && e.error !== "aborted") fails++;
    };
    r.onend = () => {
      if (rec !== r) return;
      if (last) { tell("final", { text: last }); last = ""; }
      if (want && fails < 5) setTimeout(() => { if (want && rec === r) session(); }, 60);
      else { want = false; rec = null; tell("state", { state: "idle" }); }
    };
    try { r.start(); } catch (e) { want = false; if (no) no({ code: e.name }); }
  }
  const dictation = SR && {
    start: () => new Promise((ok, no) => { want = true; fails = 0; session(ok, no); }),
    stop: async () => { want = false; const r = rec; rec = null; if (r) r.abort(); },
    onPartial: f => cb.partial.push(f), onFinal: f => cb.final.push(f), onState: f => cb.state.push(f),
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
