import { timeline } from "./time.js";
import { createStage } from "./scene.js";
import { clamp, smooth, out, ramp, lum } from "./draw.js";
const root = document.documentElement, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const nav = $("#nav"), btn = $(".menu-btn"), track = $("#film"), stageEl = $(".stage");

/* Menü */
const menu = (on) => { nav.classList.toggle("open", on); btn.setAttribute("aria-expanded", String(on)); };
btn.addEventListener("click", () => menu(!nav.classList.contains("open")));
$$("#menu a").forEach((a) => a.addEventListener("click", () => menu(false)));
addEventListener("keydown", (e) => { if (e.key === "Escape") menu(false); });
matchMedia("(prefers-reduced-motion: reduce),(max-height: 599px) and (min-aspect-ratio: 17/20),(max-height: 479px)").addEventListener("change", () => location.reload());

/* Jedes Wort steigt aus seiner Zeile. Für Screenreader bleibt der Satz ganz */
function words(el) {
  const str = el.textContent; el.textContent = ""; const sr = document.createElement("span"), vis = document.createElement("span"); sr.className = "sr"; sr.textContent = str; vis.setAttribute("aria-hidden", "true");
  str.split(" ").forEach((w) => { const s = document.createElement("span"), i = document.createElement("span"); s.className = "w"; i.textContent = w; s.append(i); vis.append(s, " "); }); el.append(sr, vis); return $$(".w>span", vis);
}

function film() {
  const FADE = ["map", "kinds", "order", "search", "level", "teams", "claim"], LEAVE = ["next", "where"]; // die übrigen Texte legt die Bewegung der Fläche frei
  // Der Suchtext liegt zweimal übereinander: dunkel auf Khaki, hell auf Grün. Die Kante der Fläche schneidet beide
  const s1 = $("[data-cap=search]"), s2 = s1.cloneNode(true); s2.dataset.cap = "search2"; s2.setAttribute("aria-hidden", "true"); s1.classList.remove("green"); s1.after(s2);
  const caps = $$(".cap").map((el) => { const name = el.dataset.cap, h = $("h2", el), split = [...FADE, ...LEAVE].includes(name); return { el, name, words: split ? words(h) : [], rest: split ? $$(".in > :not(h2)", el) : [] }; }), cap = (n) => caps.find((c) => c.name === n).el;
  const kinds = $$(".kind li"), view = $(".faq-view"), list = $(".faq-list"), questions = $$(".faq-list details"), left = $(".brand", nav), right = [$("#menu"), $(".pill", nav), btn], point = $(".dot");
  left.classList.add("l"); right.forEach((e) => e.classList.add("r"));
  let T, WIN, tall = false, vw = 0, vh = 0, faqTravel = 0, footH = 0, footTravel = 0;
  const pos = (el) => { let x = el.offsetWidth / 2, y = el.offsetHeight / 2; for (let e = el; e && e !== stageEl; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; if (getComputedStyle(e).translate === "0px -50%") y -= e.offsetHeight / 2; } return [x, y, el.offsetWidth / 2]; };
  const low = (sel) => Math.max(0, ...$$(sel).map((el) => { let y = el.offsetHeight; for (let e = el; e && e !== stageEl; e = e.offsetParent) y += e.offsetTop; return y; }));
  const goal = () => Math.max(0, -track.getBoundingClientRect().top / stageEl.clientHeight);

  function measure() {
    vw = stageEl.clientWidth; vh = stageEl.clientHeight; tall = vw / vh < 0.85; root.classList.toggle("tall", tall);
    faqTravel = Math.max(0, list.offsetHeight - view.clientHeight + 8); view.toggleAttribute("data-more", faqTravel > 0); const top = nav.offsetHeight + 40; footH = cap("foot").offsetHeight; footTravel = Math.max(0, footH - (vh - top));
    T = timeline(faqTravel / vh, footTravel / vh); track.style.height = `${((T.end + 1) * 100).toFixed(1)}svh`;
    WIN = { hero: [0, T.shrink[1]], one: [T.shrink[0], T.side1[0]], said: [T.lift[0] + 0.45, T.side1[1]], side: [T.side1[0], T.up[1]], next: [T.up[0], T.out[0] + 0.34], map: [T.out[0] + 0.5, T.types[0] + 0.3], kinds: [T.types[0] + 0.4, T.full[0] + 0.3], order: [T.full[1] - 0.32, T.pill[0] + 0.32], search: [T.pill[0] + 0.36, T.open[1]], search2: [T.open[0], T.gold[1]], where: [T.gold[0], T.bars[0] + 0.3], level: [T.profile[0] + 0.52, T.team[0] + 0.3], teams: [T.team[0] + 0.42, T.rows[1]], faq: [T.rows[0] + 0.3, T.flood[1]], claim: [T.flood[0] + 0.42, 99], foot: [T.foot[0], 99] };
    const label = Math.max(...kinds.map((e) => e.offsetHeight)) + 14;
    return { T, tall, nav: nav.offsetHeight, edge: parseFloat(getComputedStyle(nav).paddingLeft), room: Math.max(...["one", "side", "next", "search", "where", "level"].map((n) => low(`[data-cap=${n}] .in`))), teamRoom: low("[data-cap=teams] .in"), heroFoot: low("[data-cap=hero] .in"), claimFoot: low("[data-cap=claim] .in"), kindsTop: low("[data-cap=kinds] .in") + (tall ? 14 : Math.min(34, vh * 0.035)), label, dot: () => pos(point) };
  }

  function captions(s) {
    for (const c of caps) {
      const [a, b] = WIN[c.name], vis = s >= a && s < b; c.el.toggleAttribute("data-off", !vis); if (!vis || !c.words.length) continue;
      const n = c.words.length, leave = LEAVE.includes(c.name), o = c.name === "search" || c.name === "search2" || c.name === "claim" || c.name === "teams" ? 0 : clamp((s - b + 0.3) / 0.3), step = Math.min(0.045, 0.26 / n);
      c.words.forEach((el, i) => { const k = leave ? 1 : out((s - a - i * step) / 0.42), e = smooth(o * 1.5 - (i / n) * 0.5); el.style.transform = `translate3d(0,${((1 - k) * 118 - e * 118).toFixed(2)}%,0)`; });
      c.rest.forEach((el, i) => { const k = leave ? 1 : out((s - a - 0.2 - i * 0.06) / 0.4), e = smooth(o * 1.6); el.style.opacity = (smooth(k) * (1 - e)).toFixed(3); el.style.transform = `translate3d(0,${((1 - k) * 28 - e * 16).toFixed(1)}px,0)`; });
    }
    { cap("hero").style.opacity = 1 - ramp(s, T.shrink[0] + 0.34, T.shrink[0] + 0.52); cap("one").style.opacity = 1 - ramp(s, T.lift[0], T.lift[0] + 0.2); if (tall) cap("claim").style.opacity = 1 - ramp(s, T.foot[0] + 0.1, T.foot[0] + 0.4); }
    { const k = ramp(s, WIN.said[0], WIN.said[0] + 0.3); cap("said").style.opacity = k; }
    { const h = $("h2", cap("faq")), k = out((s - WIN.faq[0] - 0.26) / 0.3); h.style.opacity = smooth(k); h.style.transform = `translate3d(0,${((1 - k) * 34).toFixed(1)}px,0)`; list.style.transform = `translate3d(0,${(-faqTravel * clamp((s - T.faqRun[0]) / Math.max(0.001, T.faqRun[1] - T.faqRun[0]))).toFixed(1)}px,0)`; questions.forEach((q, i) => { const d = out((s - WIN.faq[0] - i * 0.035) / 0.42); q.style.opacity = smooth(d).toFixed(3); q.style.transform = `translate3d(0,${((1 - d) * (50 + i * 16)).toFixed(1)}px,0)`; }); }
    { const k = smooth((s - T.foot[0]) / (T.foot[1] - T.foot[0])), r = clamp((s - T.footRun[0]) / Math.max(0.001, T.footRun[1] - T.footRun[0])); cap("foot").style.transform = `translate3d(0,${(vh - footH * k + footTravel * k * (1 - r)).toFixed(1)}px,0)`; cap("foot").toggleAttribute("data-off", k <= 0); }
  }
  let sides = "";
  function attach(r) {
    for (const c of caps) { const v = r.clip[c.name] || ""; if (v.startsWith("translate:")) { c.el.style.translate = `${v.slice(10)}px 0`; continue; } if (c.name === "said") c.el.style.translate = ""; if (c.clip !== v) { c.clip = v; c.el.style.clipPath = v === "none" ? "" : v; } }
    kinds.forEach((el, i) => { const q = r.slots?.[i]; el.style.opacity = q ? q.k.toFixed(3) : 0; if (q) { el.style.setProperty("--w", `${q.w.toFixed(1)}px`); el.style.transform = `translate3d(${q.x.toFixed(1)}px,${(q.y + 12 + (1 - q.k) * 14).toFixed(1)}px,0)`; } });
    const L = lum(r.bar(60)) < 0.2, R = lum(r.bar(vw - 90)) < 0.2, key = `${L}${R}`; if (key !== sides) { sides = key; left.classList.toggle("lit", L); right.forEach((e) => e.classList.toggle("lit", R)); }
  }

  const max = Math.min(devicePixelRatio || 1, 2), st = createStage({ canvas: $("#stage"), lang: root.lang, dpr: max });
  let s = goal(), last = performance.now(), prev = -1, w = 0, h = 0, clock = 0, dpr = max, slow = 0, calm = false;
  const draw = (s, t) => { captions(s); attach(st.render(s, t)); };
  const size = (force) => { if (!force && stageEl.clientWidth === w && stageEl.clientHeight === h) return; w = stageEl.clientWidth; h = stageEl.clientHeight; kinds.forEach((el) => el.style.setProperty("--w", `${(vw = w, w / h < 0.85 ? (w - 54) / 2 : w * 0.205).toFixed(0)}px`)); st.resize(w, h, measure()); prev = -1; draw(s, clock); };
  size(); addEventListener("resize", () => size());
  // Eine Antwort macht die Liste länger: Der Film bekommt an dieser Stelle mehr Weg
  questions.forEach((q) => q.addEventListener("toggle", () => { st.resize(w, h, measure()); prev = -1; }));
  if (matchMedia("(hover:hover)").matches) { addEventListener("pointermove", (e) => st.setPointer({ x: e.clientX, y: e.clientY }), { passive: true }); document.addEventListener("pointerleave", () => st.setPointer(null)); }
  // Sprungmarken und Tastatur führen an die passende Stelle im Film
  const jump = (id, smoothly = true) => { if (!(id in T.goto)) return false; scrollTo({ top: track.offsetTop + T.goto[id] * vh, behavior: smoothly ? "smooth" : "instant" }); return true; };
  addEventListener("click", (e) => { const a = e.target.closest?.("a[href^='#']"); if (a && jump(a.hash.slice(1))) { e.preventDefault(); history.replaceState(null, "", a.hash); } });
  stageEl.addEventListener("focusin", (e) => { stageEl.scrollTop = 0; view.scrollTop = 0; if (!e.target.closest("[data-off]")) return; jump({ hero: "film", foot: "fuss", claim: "app-holen", teams: "teams", faq: "faq" }[e.target.closest("[data-cap]")?.dataset.cap], false); });
  if (location.hash) jump(location.hash.slice(1), false);
  const stop = $(".calm"), label = stop.textContent; stop.addEventListener("click", () => { calm = !calm; stop.textContent = calm ? stop.dataset.go : label; });
  window.__film = { st, draw, size, get T() { return T; } };
  if (window.__manual) return;
  (function loop(now) {
    requestAnimationFrame(loop); if (document.hidden) { last = now; return; }
    const real = now - last, dt = Math.min(real, 100); last = now; if (!calm) clock += dt / 1000;
    s += (goal() - s) * (1 - Math.exp(-dt / 105)); if (calm && Math.abs(s - prev) < 1e-4) return;
    prev = s; draw(s, clock); if (clock > 1.8 && clock < 20) st.warm(); // Karten für die Übersicht vorbereiten, eine je Bild
    slow = slow * 0.95 + (real > 22 ? 1 : 0) * 0.05; if (slow > 0.6 && dpr > 1 && clock > 3) { dpr = Math.max(1, dpr - 0.5); slow = 0; st.setRatio(dpr); size(true); }
  })(last);
}
if (root.classList.contains("film")) Promise.all([["400 20px Inter"], ["600 20px Inter"], ["700 20px Inter"], ["600 20px 'Inter Display'"], ["600 20px Fraunces"]].map(([f]) => document.fonts.load(f))).finally(film);
