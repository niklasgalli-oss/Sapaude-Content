// Eine Seite, zwei Fassungen. film: Scrollfilm für Maus und Trackpad. pages: ganze Szenen zum Wischen für Handy und iPad.
import { SCENES, GOTO, INNER, filmPlan, nearest, share } from "./time.js";
import { createStage } from "./scene.js";
import { clamp, lerp, smooth, ramp, lum } from "./draw.js";
const root = document.documentElement, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const nav = $("#nav"), btn = $(".menu-btn"), scroller = $("#scroll"), track = $("#film"), stageEl = $(".stage"), next = $(".next"), N = SCENES.length, SEARCH = SCENES.indexOf("search");

/* Menü */
const menu = (on) => { nav.classList.toggle("open", on); btn.setAttribute("aria-expanded", String(on)); };
btn.addEventListener("click", () => menu(!nav.classList.contains("open")));
$$("#menu a").forEach((a) => a.addEventListener("click", () => menu(false)));
addEventListener("keydown", (e) => { if (e.key === "Escape") menu(false); });

function start() {
  const plan = filmPlan(), caps = Object.fromEntries($$(".cap").map((el) => [el.dataset.cap, el])), inner = Object.fromEntries(SCENES.map((n) => [n, (n !== "kinds" && $(".in", caps[n])) || caps[n]]));
  const kinds = $$(".kind li"), view = $(".faq-view"), questions = $$(".faq-list details"), left = $(".brand", nav), right = [$("#menu"), $(".pill", nav), btn], point = $(".dot"), reduced = matchMedia("(prefers-reduced-motion: reduce)");
  left.classList.add("l"); right.forEach((e) => e.classList.add("r"));
  // Der Nutzensatz baut sich Wort für Wort auf. Der Platz steht von Anfang an, Screenreader lesen ihn am Stück
  const words = (() => { const el = $("h2", caps.said), str = el.textContent, sr = document.createElement("span"), vis = document.createElement("span"); sr.className = "sr"; sr.textContent = str; vis.setAttribute("aria-hidden", "true"); str.split(" ").forEach((w, i) => { if (i) vis.append(" "); const s = document.createElement("span"); s.textContent = w; vis.append(s); }); el.replaceChildren(sr, vis); return $$("span", vis); })();

  let mode, still, tall = false, vw = 0, vh = 0, cover = false, footH = 0, small = 1, lift = 0, x = 0, u = {}, clock = 0, calm = false, raw = 0, idle = 0, hold = null, busy = false, anim = null, drag = null;
  const max = Math.min(devicePixelRatio || 1, 2), st = createStage({ canvas: $("#stage"), lang: root.lang, dpr: max }); let dpr = max;

  /* ---------- Maße und Fassung ---------- */
  const wants = () => window.sapaudeMode();
  function layout(to = nearest(x)) {
    mode = wants(); if (!mode) return location.reload();
    still = mode === "pages" && reduced.matches; const pages = mode === "pages"; root.classList.add("film"); root.classList.toggle("pages", pages); root.classList.toggle("still", still); st.setStill(still || calm);
    vw = stageEl.clientWidth; vh = stageEl.clientHeight; tall = pages && vw / vh < 0.95; root.classList.toggle("tall", tall); root.classList.toggle("flat", !tall && vh < 520);
    SCENES.forEach((n) => { inner[n].style.transform = ""; }); root.classList.remove("cover"); caps.foot.style.transform = "none"; caps.foot.style.paddingTop = ""; [...inner.claim.children].forEach((e) => { e.style.transform = ""; });
    const o = stageEl.getBoundingClientRect(), box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height, b: r.bottom - o.top }; }, foot = (n) => box(inner[n]).b;
    const most = (...n) => Math.max(...n.map(foot)), room = most("one", "said", "side", "next"), room2 = most("search", "where", "level"), content = $(".foot").scrollHeight + parseFloat(getComputedStyle(caps.foot).paddingTop) + parseFloat(getComputedStyle(caps.foot).paddingBottom), navH = nav.offsetHeight;
    // Schluss und Fuß stehen zusammen im Bild: große Zeile und Kartenfächer rücken in den Platz darüber. Reicht er nicht, wird der Fuß eine eigene Seite
    const head = $("h2", caps.claim), line = box(head), wide = document.createRange(); wide.selectNodeContents(head); const rest = foot("claim") - line.b, free = vh - content, beside = !tall || vw >= 600, fit = (free - line.y - rest - (beside ? 26 : 42 + Math.max(150, vh * 0.17))) / line.h;
    small = Math.min(!beside ? 1 : (vw * 0.5) / wide.getBoundingClientRect().width, fit); cover = small < (beside ? 0.36 : 0.6); if (cover) small = 1; lift = (1 - small) * line.h; root.classList.toggle("cover", cover); footH = cover ? vh : content; caps.foot.style.height = `${footH}px`; caps.foot.style.paddingTop = cover ? `${navH + 14}px` : "";
    const d = box(point), info = { pages, mirror: !pages, tall, nav: navH, edge: parseFloat(getComputedStyle(nav).paddingLeft), low: tall ? 78 : 74, room, room2, mapRoom: foot("map"), noteRoom: foot("order"), heroFoot: foot("hero"), heroLine: box($("h1", caps.hero)).b, claimFoot: foot("claim"), claimLine: line.b, endFoot: foot("claim") - lift, beside, flat: !tall && vh < 520, kindsTop: box($("h2", caps.kinds)).b + (tall ? 18 : 26), label: Math.max(...kinds.map((e) => e.offsetHeight)) + 14, dot: [d.x + d.w / 2, d.y + d.h / 2, d.w / 2], cover, foot: footH, rows: questions.slice(0, 4).map((q) => { const r = box(q); return [r.x, r.y + view.scrollTop, r.w]; }) };
    for (let n = 0; n < 2; n++) { st.resize(vw, vh, info); st.layout.SLOTS.forEach((s, i) => { kinds[i].style.width = `${s.lw.toFixed(1)}px`; }); info.label = Math.max(...kinds.map((e) => e.offsetHeight)) + 14; delete info.under; } st.resize(vw, vh, info); // Beschriftung und Karten brauchen einander
    st.layout.SLOTS.forEach((s, i) => { const el = kinds[i]; el.style.left = `${s.lx.toFixed(1)}px`; el.style.top = `${(s.side ? s.ly - el.offsetHeight / 2 : s.ly).toFixed(1)}px`; });
    root.classList.toggle("under", tall && !!info.under); track.style.height = pages ? "" : `${Math.round((plan.end + 1) * vh)}px`; place(to);
  }
  const goal = () => plan.x(Math.max(0, -track.getBoundingClientRect().top / vh)), here = () => (mode === "film" ? nearest(x) : anim ? anim.to : Math.round(x));
  const top = (i) => track.offsetTop + (i ? plan.rest[i][0] + Math.min(0.24, (plan.rest[i][1] - plan.rest[i][0]) / 2) : 0) * vh;
  function place(i, smoothly) { if (mode === "film") scrollTo({ top: top(i), behavior: smoothly ? "smooth" : "instant" }); else if (smoothly) return slide(i); anim = drag = null; if (!smoothly) { x = raw = i; hold = null; for (const n in INNER) { const j = SCENES.indexOf(n); if (j < i) u[n] = 1; else if (j > i) u[n] = 0; } } }
  const slide = (to, fast = 1) => { anim = { from: x, to, t: 0, d: Math.max(0.26, (Math.max(x, to) > SEARCH - 1 && Math.min(x, to) < SEARCH && Math.abs(to - x) <= 1 ? 1.25 : 0.78) * Math.sqrt(Math.abs(to - x))) / fast }; };
  // Ein Schritt läuft durch den Übergang. Weite Sprünge blenden, statt alle Szenen dazwischen abzuspielen
  function go(i, wait) {
    i = clamp(i, 0, N - 1); const from = here(); if (busy || (i === from && Math.abs(x - i) < 0.01)) return; if (still || wait === false) return place(i);
    if (Math.abs(i - from) <= 1) return place(i, true);
    busy = true; stageEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: "ease-out", fill: "forwards" }).finished.then((a) => { place(i); draw(state()); a.cancel(); stageEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }); busy = false; });
  }

  /* ---------- Bild ---------- */
  function state() { // aus der Stelle x wird: Szene i, Übergang k, Aufbau u und v
    if (still) return { i: Math.round(x), k: 0, u: 1, v: 1 };
    let i = Math.min(N - 1, Math.floor(x + 1e-4)), f = Math.max(0, x - i), s; if (mode === "pages") s = { i, k: f, u: u[SCENES[i]] ?? 1, v: u[SCENES[i + 1]] ?? 1 }; else { const q = share(i + 1); s = { i, k: Math.min(1, f / q), u: 1, v: q < 1 ? clamp((f - q) / (1 - q)) : 1 }; }
    return s.k > 0.9995 ? { i: i + 1, k: 0, u: s.v, v: 1 } : s;
  }
  let sides = "";
  function draw(s) {
    const { i, k } = s, r = st.render(s, still || calm ? Math.max(clock, 3) : clock), name = SCENES[i], coming = SCENES[i + 1];
    for (const n of SCENES) { if (n === "foot") continue; let a = n === name ? 1 - ramp(k, 0, n === "hero" ? 0.18 : 0.28) : n === coming ? ramp(k, 0.7, 0.98) : 0; if (n === "claim" && (name === "foot" || (name === "claim" && k > 0))) a = cover ? 1 - (name === "foot" ? 1 : ramp(k, 0, 0.3)) : 1; const el = caps[n]; if (el.a !== a) { el.a = a; el.toggleAttribute("data-off", a <= 0.01); inner[n].style.opacity = a.toFixed(3); inner[n].style.transform = n === coming && a < 1 && !still ? `translate3d(0,${((1 - a) * 12).toFixed(1)}px,0)` : ""; if (n === "faq") $("h2", el).style.opacity = view.style.opacity = a.toFixed(3); } }
    { const p = name === "said" ? Math.max(s.u, clamp(k / 0.1)) : coming === "said" ? s.v : 0, m = words.length; words.forEach((el, j) => { el.style.opacity = smooth((p - (j / m) * 0.72) / 0.28).toFixed(3); }); }
    { const f = name === "foot" ? 1 : coming === "foot" ? smooth(cover ? clamp((k - 0.22) / 0.78) : k) : 0; [...inner.claim.children].forEach((e, j) => { e.style.transform = f > 0 && !cover ? (j ? `translate3d(0,${(-lift * f).toFixed(1)}px,0)` : `scale(${lerp(1, small, f).toFixed(4)})`) : ""; }); caps.foot.style.transform = `translate3d(0,${(vh - footH * f).toFixed(1)}px,0)`; caps.foot.toggleAttribute("data-off", f <= 0); }
    const L = lum(r.bar(60)) < 0.2, R = lum(r.bar(vw - 90)) < 0.2, B = lum(r.page) < 0.2, key = `${L}${R}${B}`; if (key !== sides) { sides = key; left.classList.toggle("lit", L); right.forEach((e) => e.classList.toggle("lit", R)); next.classList.toggle("lit", B); }
    next.toggleAttribute("data-off", i >= N - 2 && (i === N - 1 || k > 0.06));
  }

  // Ein Zeitschritt in Sekunden
  function step(dt) {
    if (stageEl.clientWidth !== vw || stageEl.clientHeight !== vh || wants() !== mode) layout();
    if (!calm) clock += dt;
    if (mode === "pages") {
      if (anim) { anim.t += dt; const p = clamp(anim.t / anim.d); x = anim.from + (anim.to - anim.from) * (1 - Math.pow(1 - p, 1.7)); if (p >= 1) { x = anim.to; anim = null; } }
      for (const n in INNER) { const j = SCENES.indexOf(n); if (x <= j - 0.98) u[n] = 0; else if (x >= j + 0.5) u[n] = 1; else if (Math.abs(x - j) < 0.03) u[n] = Math.min(1, (u[n] || 0) + dt / INNER[n].zeit); }
    } else {
      const to = goal(); if (Math.abs(to - raw) > 1e-4) { raw = to; idle = 0; } else idle += dt;
      if (!hold && idle > 0.32 && Math.abs(raw - Math.round(raw)) > 1e-3) hold = { n: nearest(raw), from: raw };
      if (hold && !(hold.n > hold.from ? raw >= hold.from - 0.06 && raw < hold.n : raw <= hold.from + 0.06 && raw > hold.n)) hold = null;
      const aim = hold ? hold.n : raw; x += (aim - x) * (1 - Math.exp(-dt / (hold ? 0.2 : 0.105))); if (Math.abs(aim - x) < 4e-4) x = aim;
    }
    draw(state());
  }

  /* ---------- Bedienung ---------- */
  next.addEventListener("click", () => go(here() + 1));
  // Wischen: das Bild folgt dem Finger, hoch und runter oder seitlich. Eine Geste, eine Szene. Unterwegs greifbar
  stageEl.addEventListener("touchstart", (e) => { if (mode !== "pages" || busy) return; if (e.touches.length > 1) { if (drag?.on) settle(); drag = null; return; } const t = e.touches[0]; drag = { x: t.clientX, y: t.clientY, at: x, box: e.target.closest(".faq-view,footer"), v: 0, last: 0, time: e.timeStamp }; }, { passive: true });
  stageEl.addEventListener("touchmove", (e) => {
    if (!drag) return; const t = e.touches[0], dx = t.clientX - drag.x, dy = t.clientY - drag.y;
    if (!drag.on) {
      if (Math.hypot(dx, dy) < 7) return; drag.side = Math.abs(dx) > Math.abs(dy) * 1.2; const b = drag.box; if (b && !drag.side && (dy < 0 ? b.scrollTop + b.clientHeight < b.scrollHeight - 1 : b.scrollTop > 0)) { drag = null; return; } // die Liste rollt erst selbst zu Ende
      drag.on = true; drag.at = x; drag.zero = drag.side ? dx : dy; anim = null; menu(false);
    }
    if (e.cancelable) e.preventDefault(); const d = -((drag.side ? dx : dy) - drag.zero) / (drag.side ? vw : vh) * 1.15, whole = Math.abs(drag.at - Math.round(drag.at)) < 1e-3, lo = whole ? Math.round(drag.at) - 1 : Math.floor(drag.at), hi = whole ? Math.round(drag.at) + 1 : Math.ceil(drag.at), dt = Math.max(1, e.timeStamp - drag.time);
    drag.v = drag.v * 0.4 + ((d - drag.last) / dt) * 600; drag.last = d; drag.time = e.timeStamp; drag.lo = Math.max(0, lo); drag.hi = Math.min(N - 1, hi); if (!still) x = clamp(drag.at + d, drag.lo, drag.hi);
  }, { passive: false });
  const settle = () => { const { last, v, lo, hi, at } = drag, way = Math.abs(last) < 0.05 && Math.abs(v) < 0.25 ? 0 : Math.sign(Math.abs(v) > 0.25 ? v : last), back = Math.round(at); drag = null; const to = way > 0 ? hi : way < 0 ? lo : back; still ? place(to) : slide(to); };
  ["touchend", "touchcancel"].forEach((n) => stageEl.addEventListener(n, () => { if (drag?.on) settle(); drag = null; }, { passive: true }));
  // Schmales Fenster am PC: ein Dreh am Rad, eine Szene
  { let quiet = 0, lock = 0, was = 0; stageEl.addEventListener("wheel", (e) => { if (mode !== "pages" || e.ctrlKey) return; const b = e.target.closest(".faq-view,footer"), d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (b && (d > 0 ? b.scrollTop + b.clientHeight < b.scrollHeight - 1 : b.scrollTop > 0)) { lock = e.timeStamp + 250; return; } e.preventDefault(); const fresh = e.timeStamp - quiet > 140 || Math.abs(d) > was * 1.6 + 8; quiet = e.timeStamp; was = Math.abs(d); if (Math.abs(d) < 4 || !fresh || e.timeStamp < lock) return; lock = e.timeStamp + 620; go(here() + Math.sign(d)); }, { passive: false }); }
  addEventListener("keydown", (e) => { if (mode !== "pages" || e.altKey || e.ctrlKey || e.metaKey) return; const press = e.target.closest?.("a,button,summary"), d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key] || (e.key === " " && !press ? (e.shiftKey ? -1 : 1) : 0); if (d) { e.preventDefault(); go(here() + d); } });
  if (matchMedia("(hover:hover)").matches) { addEventListener("pointermove", (e) => st.setPointer({ x: e.clientX, y: e.clientY }), { passive: true }); document.addEventListener("pointerleave", () => st.setPointer(null)); }
  addEventListener("click", (e) => { const id = e.target.closest?.("a[href^='#']")?.hash.slice(1); if (id in GOTO) { e.preventDefault(); go(GOTO[id]); history.replaceState(null, "", `#${id}`); } });
  stageEl.addEventListener("focusin", (e) => { stageEl.scrollTop = scroller.scrollTop = 0; const c = e.target.closest("[data-cap]"); if (c?.hasAttribute("data-off")) go(SCENES.indexOf(c.dataset.cap), false); });
  { const stop = $(".calm"), label = stop.textContent; stop.addEventListener("click", () => { calm = !calm; stop.textContent = calm ? stop.dataset.go : label; st.setStill(calm || still); }); }
  reduced.addEventListener("change", () => layout());

  layout(GOTO[location.hash.slice(1)] || 0); draw(state());
  window.__film = { st, step, go, place, SCENES, plan, get x() { return x; }, get mode() { return mode; }, set clock(v) { clock = v; }, get vh() { return vh; }, set x(v) { x = raw = v; } };
  if (window.__manual) return;
  let last = performance.now(), slow = 0;
  (function loop(now) {
    requestAnimationFrame(loop); const real = now - last; last = now; if (document.hidden) return; step(clamp(real, 0, 100) / 1000); if (clock > 1.8 && clock < 30) st.warm(); // Karten für die Übersicht vorbereiten, eine je Bild
    slow = slow * 0.95 + (real > 22 ? 1 : 0) * 0.05; if (slow > 0.6 && dpr > 1 && clock > 3) { dpr = Math.max(1, dpr - 0.5); slow = 0; st.setRatio(dpr); layout(); }
  })(last);
}
const fonts = ["400 20px Inter", "600 20px Inter", "700 20px Inter", "600 20px 'Inter Display'", "600 20px Fraunces"];
if (window.sapaudeMode()) Promise.all(fonts.map((f) => document.fonts.load(f))).finally(start);
else ["resize", "orientationchange"].forEach((e) => addEventListener(e, () => window.sapaudeMode() && location.reload()));
