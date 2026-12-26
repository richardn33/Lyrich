/* The welcome for one night's sing-along: holly, sparkle and a Santa hat, up on every watching screen before the first song and between songs.
   It goes by itself after UNTIL. For another show, change the words and the date. Font: Berkshire Swash, SIL Open Font License 1.1 */
window.Welcome = (() => {
  const UNTIL = Date.parse("2026-12-27T03:00:00Z");
  const css = `@font-face{font-family:"Berkshire Swash";src:url(festive.woff2) format("woff2");font-display:swap}
#welcome{position:fixed;inset:0;z-index:20;overflow:hidden;color:#fff;background:radial-gradient(circle at 50% 42%,#7a35c9 0,#4b1a8a 48%,#1f0744 100%);display:flex;align-items:center;justify-content:center;text-align:center}
#welcome svg.fr{position:absolute;inset:0;width:100%;height:100%}
#welcome .in{position:relative;font-family:"Berkshire Swash",Georgia,serif;line-height:1.12;padding:calc(var(--h)*1.25);text-shadow:0 .05em .12em #14032f}
#welcome p{margin:0}
#welcome .a{font-size:calc(var(--u)*5.2)}
#welcome .b{font-size:calc(var(--u)*11.5);margin-top:.12em}
#welcome .c{font-size:calc(var(--u)*7.4);color:#ff9db0}
#welcome .d{font-size:calc(var(--u)*4.6);margin-top:.55em;color:#a9f5c4}
#welcome .d b{font-weight:400;font-size:1.3em;color:#fff;white-space:nowrap}
#welcome .k{position:relative;display:inline-block}
#welcome .k svg{position:absolute;left:-.42em;top:-.36em;width:.95em;transform:rotate(-14deg);filter:drop-shadow(0 .03em .05em #14032f)}
#welcome .e{font:600 max(.8rem,calc(var(--u)*1.7))/1.3 system-ui,sans-serif;margin-top:1.6em;color:#e6d8ff}
#welcome .e.next{font:400 calc(var(--u)*4)/1.2 "Berkshire Swash",Georgia,serif;margin-top:.7em;color:#fff}
#welcome .tw{animation:tw 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes tw{0%,100%{opacity:.12;transform:scale(.45)}50%{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){#welcome .tw{animation:none;opacity:.85}}`;
  const HAT = `<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M18 76C22 40 44 10 74 12c20 1 32 16 34 36-8-8-16-10-22-8 6 10 10 22 12 36z" fill="#e3172f"/><path d="M74 12c20 1 32 16 34 36-8-8-16-10-22-8-3-8-7-12-13-15z" fill="#b30d22"/><rect x="8" y="70" width="100" height="22" rx="11" fill="#fff"/><path d="M18 86q40 7 80 0" stroke="#d9d3ea" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="108" cy="54" r="11" fill="#fff"/></svg>`;
  const LEAF = "M0 0C3-5 6-9 12-10Q14-15 20-16Q22-12 27-11Q31-15 37-14Q38-9 43-7Q48-6 56 0Q48 6 43 7Q38 9 37 14Q31 15 27 11Q22 12 20 16Q14 15 12 10C6 9 3 5 0 0Z";
  const STAR = "M0-10Q1.4-1.4 10 0Q1.4 1.4 0 10Q-1.4 1.4-10 0Q-1.4-1.4 0-10Z";
  let box = null, state = "";
  const leaf = (r, f) => `<g transform="rotate(${r})"><path d="${LEAF}" fill="${f}" stroke="#06391c" stroke-width="1.2"/><path d="M4 0H49" stroke="#9be8b4" stroke-width="1.4" opacity=".7"/></g>`;
  const berries = `<g fill="#e3172f" stroke="#7d0717" stroke-width="1"><circle cx="-6" cy="-4" r="7.5"/><circle cx="7" cy="-5" r="7.5"/><circle cx="1" cy="7" r="7.5"/></g><g fill="#fff" opacity=".85"><circle cx="-8" cy="-7" r="1.9"/><circle cx="5" cy="-8" r="1.9"/><circle cx="-1" cy="4" r="1.9"/></g>`;
  function frame() {
    if (!box) return;
    const W = box.clientWidth, H = box.clientHeight, h = Math.max(30, Math.min(W, H) * .105), m = h * .52, s = h / 62; let o = "", n = 0;
    box.style.setProperty("--h", h + "px"); box.style.setProperty("--u", (W > H ? Math.min(W / 100, H / 57) : Math.min(W * .0155, H * .01)) + "px");
    const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5; return x - Math.floor(x); };
    o += `<rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}" rx="${m * .5}" fill="none" stroke="#0f6b34" stroke-width="${h * .13}"/>`;
    const sprig = (x, y, r, big) => { const k = s * (big ? 1.5 : 1), c = ["#1f9d4d", "#157a3a", "#2bb35d"]; n++;
      o += `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${leaf(-14, c[n % 3])}${leaf(194, c[(n + 1) % 3])}${big ? leaf(90, c[2]) : ""}${berries}</g>`; };
    const side = (x0, y0, x1, y1, r) => { const L = Math.hypot(x1 - x0, y1 - y0), q = Math.max(2, Math.round(L / (h * 1.55))); for (let i = 1; i < q; i++) sprig(x0 + (x1 - x0) * i / q, y0 + (y1 - y0) * i / q, r + (i % 2 ? 0 : 180), false); };
    side(m, m, W - m, m, 0); side(m, H - m, W - m, H - m, 0); side(m, m, m, H - m, 90); side(W - m, m, W - m, H - m, 90);
    [[m, m, -45], [W - m, m, 45], [W - m, H - m, 135], [m, H - m, 225]].forEach(c => sprig(...c, true));
    const col = ["#fff", "#ffd1dc", "#c9f7da", "#dcc6ff"];
    for (let i = 0; i < 46; i++) { // sparkles: most along the frame, some out in the open
      const along = i < 30, e = i % 4, t = rnd(i), d = m * (1.1 + rnd(i + 50) * 1.3);
      const x = !along ? W * rnd(i + 90) : e < 2 ? W * t : e === 2 ? d : W - d, y = !along ? H * rnd(i + 130) : e === 0 ? d : e === 1 ? H - d : H * t;
      o += `<g transform="translate(${x} ${y}) scale(${s * (along ? .7 + rnd(i + 7) : .35 + rnd(i + 7) * .5)})"><path class="tw" style="animation-delay:-${(rnd(i + 20) * 2.6).toFixed(2)}s" d="${STAR}" fill="${col[i % 4]}"/></g>`;
    }
    box.querySelector("svg.fr").innerHTML = o;
  }
  function make() {
    const st = document.createElement("style"); st.textContent = css; document.head.append(st);
    box = document.createElement("section"); box.id = "welcome"; box.setAttribute("aria-label", "Welcome");
    box.innerHTML = `<svg class="fr" aria-hidden="true"></svg><div class="in"><p class="a">Welcome to the</p><p class="b"><span class="k">K${HAT}</span>ing\u2019s Head</p><p class="c">Boxing Day sing-along</p><p class="d">featuring <b>Richard Navarro</b></p><p class="e" role="status"></p></div>`;
    document.body.append(box); frame(); new ResizeObserver(frame).observe(box);
    const ad = document.querySelector("#ad"); if (ad) { const fit = () => { box.style.bottom = ad.offsetHeight + "px"; }; fit(); new ResizeObserver(fit).observe(ad); } // the gig advert keeps its place below
  }
  return { due: () => Date.now() < UNTIL, show(on, note, next) { if (on && !box) make(); if (!box) return; if (box.hidden === on) { box.hidden = !on; if (on) frame(); } if (note !== state) { state = note; box.querySelector(".e").textContent = note; } box.querySelector(".e").classList.toggle("next", !!next); } };
})();
