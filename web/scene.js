// Bühne: zeichnet Szene i und den Übergang k zur nächsten. Texte sind entweder ganz da oder ganz weg, nie angeschnitten.
import { C, TEXT } from "./cards.js";
import * as D from "./draw.js";
import { SCENES } from "./time.js";
const { SW, SH, SR, clamp, lerp, io, ramp, smooth, spring, rr, dot, text, mix } = D;
const geo = (a, b, k) => a * Math.pow(b / a, k), rl = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), span = (s, a, b) => clamp((s - a) / (b - a));
const PAGE = { hero: C.wine, one: C.paper, said: C.paper, side: C.wine2, next: C.olive, map: C.ink, kinds: C.ink, order: C.khaki, search: C.green, where: C.gold, level: C.paper, faq: C.paper, claim: C.blue, foot: C.ink };

export function createStage({ canvas, lang, dpr }) {
  const main = canvas.getContext("2d", { alpha: false }), tx = TEXT[lang] || TEXT.de, layer = document.createElement("canvas"), lg = layer.getContext("2d");
  let g = main, W = 0, H = 0, tall = false, m, P, P2, HERO, NOTE, PILL, MAP, SLOTS, FAN, END, ratio = dpr, sprites = new Map(), ptr = [0, 0], aim = [0, 0], since = {}, still = false, now = 0;
  const fill = (c, x = 0, y = 0, w = W, h = H) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const at = (x, y, k, fn) => { g.save(); g.translate(x, y); g.scale(k, k); fn(); g.restore(); };
  const age = (name) => (still ? 99 : name in since ? now - since[name] : 0);
  // Blendet eine ganze Zeichnung. box: Ausschnitt in Seitenmaßen
  function fade(a, box, fn) {
    if (a <= 0) return; if (a >= 1) return fn();
    const x = Math.max(0, Math.floor(box[0])), y = Math.max(0, Math.floor(box[1])), w = Math.min(W, Math.ceil(box[0] + box[2])) - x, h = Math.min(H, Math.ceil(box[1] + box[3])) - y; if (w <= 0 || h <= 0) return;
    lg.setTransform(ratio, 0, 0, ratio, 0, 0); lg.clearRect(x, y, w, h); g = lg; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); fn(); g.restore(); g = main;
    g.globalAlpha = a; g.drawImage(layer, x * ratio, y * ratio, w * ratio, h * ratio, x, y, w, h); g.globalAlpha = 1;
  }
  const frame = (p) => [p.x - 10 * p.k, p.y - 10 * p.k, (SW + 20) * p.k, (SH + 20) * p.k];
  const bezel = (p) => rr(g, p.x - 9 * p.k, p.y - 9 * p.k, (SW + 18) * p.k, (SH + 18) * p.k, (SR + 9) * p.k, "#0B0A09");
  const inside = (p, fn) => { g.save(); rr(g, p.x, p.y, SW * p.k, SH * p.k, SR * p.k); g.clip(); g.translate(p.x, p.y); g.scale(p.k, p.k); fn(); g.restore(); };
  const phone = (p, fn) => { bezel(p); inside(p, fn); };

  function resize(w, h, info) {
    W = w; H = h; m = info; tall = m.tall; canvas.width = layer.width = Math.round(W * ratio); canvas.height = layer.height = Math.round(H * ratio); sprites.clear();
    const right = { x: W * 0.5, w: W * 0.5 - m.edge }, left = { x: m.edge, w: W * 0.5 - m.edge }, art = tall ? { x: m.edge, w: W - 2 * m.edge } : m.mirror ? left : right, mid = (r) => r.x + r.w / 2;
    // Hochformat: der Knopf steht neben dem Gerät oder darunter, je nachdem, was das Gerät größer lässt
    const stand = (room) => { const y = room + 20 + 5, side = Math.min((H - y - 16) / (SH + 9), (W - 2 * 82) / (SW + 18)), under = Math.min((H - y - m.low - 6) / (SH + 9), (W - 40) / (SW + 18)); m.under ??= under >= side; const k = m.under ? under : side; return { k, x: (W - SW * k) / 2, y }; };
    if (tall) P = stand(m.room);
    else { const top = m.nav + 14, k = Math.min((H - top - 22) / (SH + 18), (right.w - 10) / (SW + 18), 1.25); P = { k, x: mid(right) - (SW * k) / 2, y: top + (H - top - 22 - SH * k) / 2 }; }
    P2 = tall ? stand(m.room2) : { ...P, x: mid(art) - (SW * P.k) / 2 };
    const low = !m.pages ? 0 : tall && W < 600 && !m.under ? 98 : m.low, box = (r, top, bottom, bx, by, bw, bh, cap = 9) => { const k = Math.min(r.w / bw, (bottom - top) / bh, cap); return { k, x: mid(r) - (bx + bw / 2) * k, y: (top + bottom) / 2 - (by + bh / 2) * k }; };
    const page = { x: m.edge, w: W - 2 * m.edge };
    const under = (line, share) => { const top = line + 38, foot = H - 42, k = Math.min((W * share) / 312, (foot - top) / 276); return { k, x: W - m.edge - 356 * k, y: (top + foot) / 2 - 279 * k }; }; // Kartenfächer mit Luft unter der großen Zeile
    HERO = tall ? box(page, m.heroFoot + 18, H - low - 10, 41, 164, 311, 246) : under(m.heroLine, 0.46);
    if (!tall && !m.flat) { HERO.x0 = (m.edge + (m.pages ? 176 : 0) - HERO.x) / HERO.k; HERO.n = 4; }
    FAN = tall ? box(page, m.claimFoot + 18, H - low - 10, 41, 164, 311, 246) : under(m.claimLine, 0.4);
    { const free = H - m.foot, top = m.nav + 14, foot = free - 30, k = Math.min((foot - top) / 276, (W * 0.36) / 312); END = m.cover ? FAN : !m.beside ? box(page, m.endFoot + 20, free - 22, 41, 141, 311, 276) : { k, x: W - m.edge - 356 * k, y: (top + foot) / 2 - 279 * k }; } // neben oder über dem Fuß, immer ganz
    NOTE = box(art, tall ? m.noteRoom + 20 : m.nav + 20, H - (tall ? low + 10 : 30), 17, 149, 357, 240);
    { const w = Math.min(720, art.w), h = tall ? clamp(W * 0.17, 60, 92) : clamp(H * 0.1, 56, 92), cy = tall ? (m.room2 + 20 + H - low) / 2 : H * 0.52; PILL = [mid(art) - w / 2, cy - h / 2, w, h]; }
    // Übersicht: drei Themen mal vier oder fünf Karten, alle ganz im Bild
    { const cols = tall ? 4 : 5, px = SW + 64, py = SH + 84, bw = cols * px - 64, bh = 3 * py - 84, wide = W >= 600, top = tall ? m.mapRoom + 22 : m.nav + 22, bottom = H - (tall && (m.under || wide) ? low + 4 : 26), room = tall && !m.under && !wide ? { x: m.edge, w: W - m.edge - 84 } : tall ? page : right, k = Math.min(room.w / bw, (bottom - top) / bh); MAP = { k, cols, px, py, x: tall ? (m.under || wide ? mid(page) - (bw * k) / 2 : m.edge) : mid(room) - (bw * k) / 2, y: top + (tall ? 0 : (bottom - top - bh * k) / 2) + py * k }; }
    // Vier Kartentypen: Liste auf dem Handy, sonst nebeneinander
    { const top = m.kindsTop, bottom = H - (m.pages ? low + 6 : 26); SLOTS = [0, 1, 2, 3].map((i) => {
      if (tall && W < 600) { const row = Math.min((bottom - top - 36) / 4, 168), k = row / 467, y = top + i * (row + 12); return { k, x: m.edge, y, h: 467, lx: m.edge + SW * k + 18, ly: y + row / 2, lw: W - 2 * m.edge - SW * k - 18, side: 1 }; }
      if (tall) { const gap = 28, cw = (page.w - gap) / 2, room = (bottom - top - gap) / 2 - m.label, k = Math.min(cw / SW, room / 467), x = m.edge + (i % 2) * (cw + gap), y = top + (i > 1 ? 1 : 0) * (467 * k + m.label + gap); return { k, x, y, h: 467, lx: x, ly: y + 467 * k + 12, lw: cw }; }
      const room = bottom - top - m.label, full = (room / SH) * SW > 130, h = full ? SH : 467, k = Math.min((page.w - 3 * 28) / 4 / SW, room / h), pitch = (page.w - SW * k) / 3, x = m.edge + i * pitch; return { k, x, y: top, h, lx: x, ly: top + h * k + 12, lw: Math.min(pitch - 18, Math.max(SW * k, 150)) }; }); }
  }

  /* ---------- Karten im Gerät ---------- */
  // Text und Szene einer Karte ohne Grund, damit sie als Ganzes blenden kann
  function content(p, name, a, o = {}) {
    fade(a, frame(p), () => inside(p, () => { const card = tx.cards[name], hi = o.hi || 0, d = 1 - 0.74 * hi; if (!o.bare) D.scene(g, name, tx, o); D.header(g, card, D.on(D.COLORS[name]), o.hide); D.panel(g, card, D.panelTop(name), tx, { a: d, use: 1 / d }); }));
  }
  // Die Farbe wandert als Kante durch Gerät und Seite, der Inhalt blendet davor aus und danach ein
  function cards(p, A, B, k, { edge = 0, up = false, oa = {}, ob = {}, over } = {}) {
    const ca = D.COLORS[A], cb = D.COLORS[B || A], top = lerp(D.panelTop(A), D.panelTop(B || A), io(span(k, 0.2, 0.8))), cut = k <= 0 || !B ? (up ? SH : SW) : clamp((edge - (up ? p.y : p.x)) / p.k, 0, up ? SH : SW), tab = lerp(D.TAB[A] || 0, D.TAB[B || A] || 0, k);
    phone(p, () => { g.fillStyle = ca; g.fillRect(0, 0, SW, SH); g.fillStyle = cb; up ? g.fillRect(0, cut, SW, SH) : g.fillRect(cut, 0, SW, SH); if (over) over(top); g.fillStyle = C.paper; g.fillRect(0, top, SW, SH - top);
      const st = (c, x, w) => { g.save(); g.beginPath(); g.rect(x, 0, w, 60); g.clip(); D.status(g, c); g.restore(); }; up ? st(D.on(cut < 30 ? cb : ca), 0, SW) : (st(D.on(ca), 0, cut), st(D.on(cb), cut, SW)); D.buttons(g, tx); D.tabbar(g, tx, tab); });
    if (B && k > 0) { content(p, A, 1 - ramp(k, 0, 0.3), oa); content(p, B, ramp(k, 0.68, 0.98), ob); } else content(p, A, 1, oa);
  }
  // Der Punkt zeigt den Finger, solange gewischt wird
  function touch(p, k, up) { const a = Math.sin(span(k, 0.12, 0.88) * Math.PI); if (a <= 0.02) return; const e = io(span(k, 0.12, 0.88)); g.globalAlpha = smooth(a * 2); up ? D.finger(g, p.x + 196 * p.k, p.y + lerp(640, 300, e) * p.k, 22 * p.k + 2) : D.finger(g, p.x + lerp(320, 72, e) * p.k, p.y + 590 * p.k, 22 * p.k + 2); g.globalAlpha = 1; }

  /* ---------- Übersicht aller Karten ---------- */
  const MAIN = { "1,0": "motion", "1,1": "curve", "1,2": "grab", "2,0": "window", "3,0": "notes" }, REST = { motion: { p: 1 }, curve: { p: 1 }, grab: { p: 0.45 }, window: { p: 1 }, notes: { p: 1 }, libs: { t: 0, top: 467 }, today: { p: 0.36 } };
  const ROWBG = [C.green, C.wine, C.olive, C.khaki, C.pink], cellBg = (r, c) => mix(ROWBG[r], C.ink, r === 1 && c < 3 ? [0, 0.22, 0.4][c] : Math.min(0.42, c * 0.09));
  const paint = (q, r, c) => { const n = MAIN[`${r},${c}`]; if (n) D.screen(q, n, tx, REST[n]); else { const [topic, list] = tx.map[r]; D.smallScreen(q, topic, list[c], cellBg(r, c), (r * 4 + c * 3 + (r > 2 ? 1 : 0)) % 10); } };
  function sprite(r, c) { const key = `${r},${c}`; let s = sprites.get(key); if (!s) { const k = MAP.k * ratio * 1.15; s = document.createElement("canvas"); s.width = Math.ceil(SW * k); s.height = Math.ceil(SH * k); const q = s.getContext("2d"); q.scale(k, k); rr(q, 0, 0, SW, SH, 46); q.clip(); paint(q, r, c); sprites.set(key, s); } return s; }
  const cells = (fn) => { for (let r = 1; r < 4; r++) for (let c = 0; c < MAP.cols; c++) fn(r, c); };
  const cell = (v, r, c) => [v.x + c * MAP.px * v.k, v.y + (r - 2) * MAP.py * v.k, SW * v.k, SH * v.k];
  const ROUTE = [[1, 0], [1, 2], [1.5, 2], [1.5, 0], [2, 0], [2, 1], [2.5, 1], [2.5, 0], [3, 0], [3, 2]];
  function route(k, a) {
    if (a <= 0) return null; const pts = ROUTE.map(([r, c]) => [MAP.x + (c * MAP.px + SW / 2) * MAP.k, MAP.y + ((r - 2) * MAP.py + SH / 2) * MAP.k]), len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let left = len.reduce((x, y) => x + y, 0) * k, head = pts[0]; const go = [head];
    for (let i = 0; i < len.length && left > 0; i++) { head = rl(pts[i], pts[i + 1], Math.min(1, left / len[i])); go.push(head); left -= len[i]; }
    g.globalAlpha = a; g.beginPath(); go.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.lineWidth = tall ? 3 : 5; g.lineJoin = g.lineCap = "round"; g.strokeStyle = C.paper; g.stroke(); g.globalAlpha = 1; return head;
  }
  const KIND = ["motion", "libs", "today", "notes"], live = () => { const a = age("kinds"); return [{ p: D.trailU(still ? 3 : a + 1.6) }, { t: still ? 0 : a, top: SLOTS[1].h < SH ? 467 : undefined }, { p: still ? 0.36 : (0.36 + a / 4.8) % 1 }, { p: 1 }]; };
  const kind = (i, x, y, k, h, o) => { g.save(); rr(g, x, y, SW * k, h * k, 42 * k); g.clip(); at(x, y, k, () => D.screen(g, KIND[i], tx, o)); g.restore(); };
  const slotBox = (s) => [s.x - 1, s.y - 1, SW * s.k + 2, s.h * s.k + 2];

  /* ---------- Szenen. k = 0: die Szene steht. k bis 1: Übergang zur nächsten. u: Aufbau dieser Szene, v: Aufbau der nächsten ---------- */
  const PLAY = {
    hero(k, r) { // Die ganze Seite ist die Karte, dann schrumpft sie auf das Gerät
      const e = io(span(k, 0.1, 1)), y0 = lerp(0, P.y, io(span(k, 0.1, 0.66))), R = [lerp(0, P.x, e), y0, lerp(W, SW * P.k, e), lerp(H, P.y + SH * P.k, e) - y0], bz = 9 * P.k * ramp(y0, m.nav * 0.7, m.nav), rad = SR * P.k * io(span(k, 0.1, 0.66)), zk = geo(HERO.k, P.k, e), q = Math.abs(HERO.k - P.k) < 0.02 ? e : (zk - HERO.k) / (P.k - HERO.k), top = lerp(H + 40, P.y + 467 * P.k, io(span(k, 0.1, 0.98)));
      fill(C.paper); if (k > 0) rr(g, R[0] - bz, R[1] - bz, R[2] + 2 * bz, R[3] + 2 * bz, rad + bz, "#0B0A09"); g.save(); rr(g, ...R, rad, C.wine); g.clip(); at(lerp(HERO.x, P.x, q), lerp(HERO.y, P.y, q), zk, () => D.scene(g, "motion", tx, { p: still ? 1 : now < 1.7 ? spring(clamp(now / 1.7)) : 1, floor: 5000, wide: HERO.x0 === undefined ? undefined : { x0: HERO.x0, n: HERO.n, s: 1 - io(span(k, 0, 0.7)) }, lean: aim.map((v) => v * 26 * (1 - k)) })); fill(C.paper, R[0], top, R[2], H); g.restore();
      fade(ramp(k, 0.74, 0.99), frame(P), () => inside(P, () => { D.status(g, C.paper); D.header(g, tx.cards.motion, C.paper); D.panel(g, tx.cards.motion, 467, tx); D.buttons(g, tx); D.tabbar(g, tx, 0); }));
      r.bar = (x) => (y0 < m.nav / 2 && x > R[0] && x < R[0] + R[2] ? C.wine : C.paper);
    },
    one(k, r) { fill(C.paper); cards(P, "motion", null, 0, { oa: { t: now, hi: smooth(span(k, 0.2, 0.9)) } }); },
    said(k, r) { // Seitwärts: tiefer in dasselbe Thema
      const L = W * (1 - io(span(k, 0.14, 0.86))); fill(C.paper); if (k > 0) fill(C.wine2, L, 0, W - L + 1); cards(P, "motion", "curve", k, { edge: L, oa: { t: now, hi: 1 }, ob: { p: curve() } }); touch(P, k); r.bar = (x) => (x < L ? C.paper : C.wine2);
    },
    side(k, r) { // Hoch: das nächste Thema
      const L = H * (1 - io(span(k, 0.14, 0.86))); fill(C.wine2); if (k > 0) fill(C.olive, 0, L, W, H - L + 1); cards(P, "curve", "window", k, { edge: L, up: true, oa: { p: curve() }, ob: { p: slide() } }); touch(P, k, true); r.bar = () => (L < m.nav / 2 ? C.olive : C.wine2);
    },
    next(k, r) { // Die Kamera zieht auf
      const z = io(span(k, 0.1, 1)), vk = geo(P.k, MAP.k, z), q = (vk - P.k) / (MAP.k - P.k || 1), v = { k: vk, x: lerp(P.x, MAP.x, q), y: lerp(P.y, MAP.y, q) }, f = io(z * 1.5), R = rl([0, 0, W, H], [v.x, v.y, SW * vk, SH * vk], f), a = ramp(z, 0.62, 0.98);
      fill(C.ink); if (f < 1) rr(g, ...R, 46 * vk * f, C.olive); if (a > 0) cells((r, c) => { if (r === 2 && c === 0) return; g.globalAlpha = a; g.drawImage(sprite(r, c), ...cell(v, r, c)); g.globalAlpha = 1; });
      const b = 9 * (1 - z) * vk, rad = lerp(SR, 46, z) * vk; if (b > 0.1) rr(g, v.x - b, v.y - b, SW * vk + 2 * b, SH * vk + 2 * b, rad + b, "#0B0A09"); g.save(); rr(g, v.x, v.y, SW * vk, SH * vk, rad); g.clip(); at(v.x, v.y, vk, () => D.screen(g, "window", tx, { p: slide() })); g.restore(); r.bar = () => (R[1] < m.nav / 2 ? C.olive : C.ink);
    },
    map(k) { // Vier Karten treten vor
      fill(C.ink); const a = 1 - ramp(k, 0, 0.34), y = io(span(k, 0.08, 0.96)), w = smooth(age("map") / 3.4), way = 1 - ramp(k, 0, 0.2); const head = route(w, way);
      cells((r, c) => { if (k > 0 && c === 0 && (r === 1 || r === 3)) return; g.globalAlpha = a; if (a > 0) g.drawImage(sprite(r, c), ...cell(MAP, r, c)); g.globalAlpha = 1; }); if (head && w > 0) { g.globalAlpha = way; D.finger(g, ...head, tall ? 7 : 11); g.globalAlpha = 1; }
      if (k > 0) { const o = live(); [[0, 1], [3, 3]].forEach(([i, r]) => { const s = SLOTS[i], c = cell(MAP, r, 0), kk = geo(MAP.k, s.k, y), q = Math.abs(s.k - MAP.k) < 0.01 ? y : (kk - MAP.k) / (s.k - MAP.k); kind(i, lerp(c[0], s.x, q), lerp(c[1], s.y, q), kk, lerp(SH, s.h, y), o[i]); }); [1, 2].forEach((i) => { const s = SLOTS[i]; fade(ramp(k, 0.6, 0.95), slotBox(s), () => kind(i, s.x, s.y, s.k, s.h, o[i])); }); }
    },
    kinds(k, r, u, v) { // Die Anwendung wird zur ganzen Fläche
      const s = SLOTS[3], o = live(), f = io(span(k, 0.08, 0.98)); fill(C.ink); [0, 1, 2].forEach((i) => fade(1 - ramp(k, 0, 0.32), slotBox(SLOTS[i]), () => kind(i, SLOTS[i].x, SLOTS[i].y, SLOTS[i].k, SLOTS[i].h, o[i]))); if (k <= 0) return kind(3, s.x, s.y, s.k, s.h, o[3]);
      const kk = geo(s.k, NOTE.k, f), q = Math.abs(NOTE.k - s.k) < 0.01 ? f : (kk - s.k) / (NOTE.k - s.k), R = rl([s.x, s.y, SW * s.k, s.h * s.k], [0, 0, W, H], f), top = lerp(s.y + 467 * s.k, H + 10, io(f * 1.3)), a = 1 - ramp(k, 0, 0.28);
      g.save(); rr(g, ...R, 42 * s.k * (1 - f), C.khaki); g.clip(); at(lerp(s.x, NOTE.x, q), lerp(s.y, NOTE.y, q), kk, () => D.scene(g, "notes", tx, { p: 1 - io(k * 1.3) * (1 - v), floor: 5000 })); fill(C.paper, R[0], top, R[2], H + 20); g.restore();
      fade(a, slotBox(s), () => { g.save(); rr(g, s.x, s.y, SW * s.k, s.h * s.k, 42 * s.k); g.clip(); at(s.x, s.y, s.k, () => { D.header(g, tx.cards.notes, C.ink); D.status(g, C.ink); D.panel(g, tx.cards.notes, 467, tx); D.buttons(g, tx); D.tabbar(g, tx, 0); }); g.restore(); }); r.bar = (x) => (x > R[0] && x < R[0] + R[2] && R[1] < m.nav / 2 ? C.khaki : C.ink);
    },
    order(k, r, u) { // Aus dem Vergleich wird das Suchfeld
      const L = H * (1 - io(span(k, 0.14, 0.86))), q = io(span(k, 0, 0.62)), h = io(span(k, 0.6, 0.97)); fill(C.khaki); if (k > 0) fill(C.green, 0, L, W, H - L + 1); r.bar = () => (L < m.nav / 2 ? C.green : C.khaki);
      if (k <= 0) return at(NOTE.x, NOTE.y, NOTE.k, () => D.scene(g, "notes", tx, { p: u, floor: 5000 }));
      if (k < 0.62) { const B = rl([NOTE.x + 17 * NOTE.k, NOTE.y + 149 * NOTE.k, 357 * NOTE.k, 240 * NOTE.k], PILL, q), rad = lerp(24 * NOTE.k, PILL[3] / 2, q); g.save(); rr(g, ...B, rad, C.paper); g.clip(); fill(C.ink, B[0], B[1], B[2] * 0.5 * (1 - io(k * 2.7)), B[3]); g.restore(); }
      fade(1 - ramp(k, 0, 0.22), [NOTE.x + 17 * NOTE.k, NOTE.y + 149 * NOTE.k, 357 * NOTE.k, 240 * NOTE.k], () => at(NOTE.x, NOTE.y, NOTE.k, () => D.scene(g, "notes", tx, { p: Math.max(u, span(k, 0, 0.12)), floor: 5000 })));
      fade(ramp(h, 0.15, 0.8), frame(P2), () => cards2(0, 0, 1)); field(span(k, 0.36, 0.6), h, ramp(k, 0.34, 0.44)); // das Suchwort steht, der Themen-Feed öffnet sich noch im Übergang
    },
    search(k, r) { // Eine Karte tiefer: dieselben Bausteine ordnen sich neu
      const L = W * (1 - io(span(k, 0.14, 0.86))); fill(C.green); if (k > 0) fill(C.gold, L, 0, W - L + 1); r.bar = (x) => (x < L ? C.green : C.gold);
      cards2(k, L, 0); if (k > 0) touch(P2, k);
    },
    where(k, r) { // Vier Themenfelder füllen das Bild und werden zu den Balken im Profil
      if (k <= 0) { fill(C.gold); cards2(1, 0, 0); r.bar = () => C.gold; return; }
      const inn = (i) => io(span(k, 0.1 + i * 0.022, 0.4 + i * 0.022)), covered = k > 0.47; fill(covered ? C.paper : C.gold); if (!covered) fade(1 - ramp(k, 0, 0.18), frame(P2), () => cards2(1, 0, 0)); else fade(ramp(k, 0.68, 0.94), frame(P2), () => phone(P2, () => D.profile(g, tx, { bars: [0, 0, 0, 0], ...count() })));
      D.BARS.forEach(([w, c], i) => { const d = io(span(k, 0.48 + (3 - i) * 0.015, 0.76 + (3 - i) * 0.015)), R = rl([0, (i * H) / 4, W * inn(i), H / 4 + 1], bar(i), d), rad = 14 * P2.k * d; rr(g, ...R, [0, rad, rad, 0], c); }); barText(ramp(k, 0.82, 0.98));
      r.bar = (x) => (k > 0.58 ? C.paper : x < W * inn(0) ? C.green : covered ? C.paper : C.gold);
    },
    level(k, r) { // Die Balken werden zu den Linien zwischen den Fragen
      fill(C.paper); if (k <= 0) return phone(P2, () => D.profile(g, tx, count()));
      fade(1 - ramp(k, 0, 0.34), frame(P2), () => phone(P2, () => D.profile(g, tx, { bars: [0, 0, 0, 0], ...count() }))); D.BARS.forEach(([w, c], i) => { const d = io(span(k, 0.12 + i * 0.03, 0.9)), to = m.rows[i] || m.rows[0], R = rl(bar(i), [to[0], to[1], to[2], 1], d), rad = 14 * P2.k * (1 - d); rr(g, ...R, [0, rad, rad, 0], mix(c, "#D3CCBD", ramp(d, 0.7, 1))); }); barText(1 - ramp(k, 0, 0.14));
    },
    faq(k, r) { // Der blaue Punkt der Marke wird zur Bühne für das Ende
      const [dx, dy, dr] = m.dot, far = Math.hypot(Math.max(dx, W - dx), Math.max(dy, H - dy)) + 20, a = span(k, 0.1, 0.72), R = lerp(dr, far, a * a * (2 - a)); fill(C.paper); if (k <= 0) return; a < 1 ? dot(g, dx, dy, R, C.blue) : fill(C.blue); fan(span(k, 0.5, 1), FAN); r.bar = (x) => (Math.hypot(x - dx, m.nav / 2 - dy) < R ? C.blue : C.paper);
    },
    claim(k, r) { // Der Fuß kommt dazu, die Schlussszene rückt zusammen und bleibt ganz. Wo beides nicht passt, blendet sie vorher aus
      fill(C.blue); const e = smooth(k); if (!m.cover) return fan(1, { k: lerp(FAN.k, END.k, e), x: lerp(FAN.x, END.x, e), y: lerp(FAN.y, END.y, e) });
      const a = 1 - ramp(k, 0, 0.3); fade(a, [FAN.x + 20 * FAN.k, FAN.y + 120 * FAN.k, 356 * FAN.k, 320 * FAN.k], () => fan(1, FAN)); r.bar = () => (m.foot * smooth(span(k, 0.22, 1)) >= H - m.nav / 2 ? C.ink : C.blue);
    },
    foot(k, r) { fill(m.cover ? C.ink : C.blue); if (!m.cover) fan(1, END); r.bar = () => (m.cover ? C.ink : C.blue); },
  };
  const curve = () => smooth((age("side") - 0.15) / 1.5), slide = () => smooth((age("next") - 0.2) / 2.2), count = () => { const k = smooth((age("level") - 0.1) / 1.1); return { level: Math.round(14 * k), n: [Math.round(38 * k), Math.round(21 * k)], big: 1 + 0.5 * Math.sin(span(age("level"), 0.1, 1.7) * Math.PI) }; };
  const bar = (i) => [P2.x, P2.y + (221 + i * 64) * P2.k, D.BARS[i][0] * P2.k, 57 * P2.k];
  const barText = (a) => { if (a <= 0) return; g.globalAlpha = a; D.BARS.forEach(([, c], i) => text(g, tx.topics[i], P2.x + 19 * P2.k, P2.y + (256 + i * 64) * P2.k, 18.3 * P2.k, 600, D.on(c), { track: -0.015 })); g.globalAlpha = 1; };
  // Übersicht und Vertiefung teilen sich eine Zeichnung. hide: der Suchtext ist noch unterwegs
  function cards2(k, L, hide) {
    const sc = () => D.scene(g, "libs", tx, { t: still ? 0 : now, m: span(k, 0.12, 0.9), floor: 467 });
    if (k >= 1) return cards(P2, "where", null, 0, { over: sc, oa: { bare: true } });
    cards(P2, "libs", "where", k, { edge: L, over: sc, oa: { bare: true, hide }, ob: { bare: true } });
  }
  function field(ty, h, a) { // Suchfeld, das zur Kopfzeile des Feeds wird
    if (a <= 0) return; const size = PILL[3] * 0.35, x0 = PILL[0] + PILL[3] * 0.95, y0 = PILL[1] + PILL[3] / 2 + size * 0.35, B = rl(PILL, [P2.x + 14 * P2.k, P2.y + 60 * P2.k, 170 * P2.k, 28 * P2.k], h), fs = geo(size, 14.5 * P2.k, h), cx = lerp(x0, P2.x + 41.5 * P2.k, h), cy = lerp(y0, P2.y + 79.5 * P2.k, h), col = mix(C.ink, C.paper, ramp(h, 0.45, 0.75));
    g.globalAlpha = 1 - ramp(h, 0.35, 0.8); rr(g, ...B, B[3] / 2, C.paper); g.globalAlpha = a; D.icons.find(g, lerp(PILL[0] + PILL[3] * 0.55, P2.x + 27 * P2.k, h), lerp(PILL[1] + PILL[3] / 2, P2.y + 74 * P2.k, h), col, lerp(PILL[3] / 44, P2.k, h), 1.8);
    const n = Math.round(ty * tx.query.length), str = tx.query.slice(0, n); if (n) text(g, str, cx, cy, fs, 600, col, { track: -0.015 * (1 - h) }); if (h < 0.3) { g.font = D.font(fs, 600); const w = n ? g.measureText(str).width * 0.985 : 0; g.globalAlpha = a * (1 - h * 3.3); rr(g, cx + w + 4, cy - fs * 0.86, Math.max(2, fs * 0.1), fs * 1.12, 2, C.blue); } g.globalAlpha = 1;
  }
  function fan(c, p) {
    if (c <= 0) return; const u = c >= 1 ? 1 : spring(c), colors = [C.ink, C.wine, C.green, C.gold, C.paper];
    at(p.x, p.y, p.k, () => colors.forEach((col, i) => { if (i && u * 4 < i * 0.12) return; const b = D.trailBox(i === 4 ? u : Math.min(i / 4, u * 1.05)); b[0] += aim[0] * 14 * (i / 4); b[1] += aim[1] * 14 * (i / 4); rr(g, ...b, col); if (i < 4) return; const k = ramp(u, 0.5, 0.95); g.globalAlpha = k; dot(g, b[0] + b[2] * 0.255, b[1] + b[3] * 0.213, b[2] * 0.12, C.blue); rr(g, b[0] + b[2] * 0.13, b[1] + b[3] * 0.77, b[2] * 0.735 * k, b[3] * 0.055, 9, C.ink); rr(g, b[0] + b[2] * 0.13, b[1] + b[3] * 0.864, b[2] * 0.465 * k, b[3] * 0.055, 9, C.mute); g.globalAlpha = 1; }));
  }

  // i: Szene, k: Weg zur nächsten, u und v: Aufbau der Szene und der nächsten, t: Uhr
  function render({ i, k, u, v }, t) {
    now = t; g = main; g.setTransform(ratio, 0, 0, ratio, 0, 0); g.globalAlpha = 1; aim = aim.map((a, n) => a + (ptr[n] - a) * 0.06);
    SCENES.forEach((n, j) => { const on = j === i || (j === i + 1 && k > 0.6); if (!on) delete since[n]; else if (!(n in since)) since[n] = t; });
    const r = { bar: () => PAGE[SCENES[i]], page: PAGE[SCENES[Math.min(SCENES.length - 1, i + (k > 0.5 ? 1 : 0))]] }; PLAY[SCENES[i]](k, r, u, v); return r;
  }
  return { render, resize, setRatio(v) { ratio = v; }, setStill(v) { still = v; }, setPointer(p) { ptr = p ? [(p.x / W) * 2 - 1, (p.y / H) * 2 - 1] : [0, 0]; }, warm() { let todo = false; cells((r, c) => { if (!todo && !(r === 2 && c === 0) && !sprites.has(`${r},${c}`)) { sprite(r, c); todo = true; } }); return todo; }, get layout() { return { P, P2, HERO, NOTE, PILL, MAP, SLOTS, FAN, END }; } };
}
