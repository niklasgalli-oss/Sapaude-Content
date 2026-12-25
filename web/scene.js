// Kamera und Ablauf. Alles hängt am Scrollfortschritt s, rückwärts läuft derselbe Film rückwärts.
import { C, TEXT } from "./cards.js";
import * as D from "./draw.js";
const { SW, SH, SR, clamp, lerp, io, ramp, smooth, spring, rr, dot, text, mix } = D;
const geo = (a, b, k) => a * Math.pow(b / a, k), rl = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

export function createStage({ canvas, lang, dpr }) {
  const g = canvas.getContext("2d", { alpha: false }), tx = TEXT[lang] || TEXT.de;
  let W = 0, H = 0, tall = false, T, m, P, P2, HERO, NOTE, PILL, MAP, SLOTS, TEAM, FAN, ratio = dpr, sprites = new Map(), ptr = [0, 0], aim = [0, 0];
  const fill = (c, x = 0, y = 0, w = W, h = H) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const at = (x, y, k, fn) => { g.save(); g.translate(x, y); g.scale(k, k); fn(); g.restore(); };
  // Gerät: schwarzer Rand, innen der Screen
  function phone(p, fn) { rr(g, p.x - 9 * p.k, p.y - 9 * p.k, (SW + 18) * p.k, (SH + 18) * p.k, (SR + 9) * p.k, "#0B0A09"); g.save(); rr(g, p.x, p.y, SW * p.k, SH * p.k, SR * p.k); g.clip(); g.translate(p.x, p.y); g.scale(p.k, p.k); fn(); g.restore(); }
  const e = (s, n, f = io) => f((s - T[n][0]) / Math.max(0.001, T[n][1] - T[n][0])), past = (s, n) => s >= T[n][1];
  const span = (s, a, b) => clamp((s - a) / (b - a));

  function resize(w, h, info) {
    W = w; H = h; m = info; T = m.T; tall = m.tall; canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio); sprites.clear();
    if (tall) { const y = m.room + 22, k = Math.max(Math.min((H - y - 20) / SH, (W - 44) / SW), (W * 0.56) / SW); P = { k, x: (W - SW * k) / 2, y }; } else { const k = Math.min((H - 126) / SH, (W * 0.34) / SW), x = Math.min(W * 0.735, W - m.edge - (SW * k) / 2 - 24); P = { k, x: x - (SW * k) / 2, y: 92 + (H - 126 - SH * k) / 2 }; }
    P2 = tall ? P : { ...P, x: Math.max(m.edge + 10, W * 0.275 - (SW * P.k) / 2) }; // ab der Anwendung steht das Gerät links
    // Einstieg: die Szene groß im Bild
    if (tall) { const room = H - m.heroFoot, k = Math.min((W * 0.9) / 312, (room - 34) / 266); HERO = { k, x: W / 2 - 196 * k, y: m.heroFoot + 10 + Math.max(0, (room - 266 * k) * 0.5) - 160 * k }; } else { const k = Math.min((W * 0.46) / 312, (H * 0.62) / 262); HERO = { k, x: W * 0.7 - 196 * k, y: H * 0.61 - 293 * k }; }
    if (tall) { const k = (W - 36) / 357; NOTE = { k, x: W / 2 - 195.5 * k, y: (m.room + H) / 2 - 12 - 269 * k }; } else { const k = Math.min((W * 0.47) / 357, (H * 0.62) / 240); NOTE = { k, x: m.edge - 17 * k, y: H * 0.535 - 269 * k }; }
    { const w = tall ? W - 36 : Math.min(720, W * 0.45), h = tall ? 68 : 92; PILL = [tall ? W / 2 - w / 2 : m.edge, (tall ? (m.room + H) / 2 - 20 : H * 0.52) - h / 2, w, h]; }
    { const py = SH + 84, k = (tall ? (H - m.room - 14) / 2.5 : H * 0.335) / py; MAP = { k, x: tall ? 24 : W * 0.53, y: (tall ? m.room + 18 : 100) + py * k, px: SW + 64, py, lim: tall ? m.room + 12 : 92 }; }
    { const gap = tall ? 14 : Math.max(18, W * 0.018), cols = tall ? 2 : 4, cw = (W - 2 * m.edge - (cols - 1) * gap) / cols, k = cw / SW, rows = tall ? 2 : 1, room = ((H - m.kindsTop - 18) / rows - m.label - (tall ? 12 : 10)) / k, ch = k * (room >= 664 ? 664 : room >= 584 ? 584 : Math.min(467, room)); SLOTS = [0, 1, 2, 3].map((i) => ({ k, x: m.edge + (i % cols) * (cw + gap), y: m.kindsTop + Math.floor(i / cols) * (ch + m.label + 12), h: ch / k })); }
    { const k = P.k * (tall ? 0.8 : 0.78), x = tall ? W / 2 : Math.max(W * 0.7, W * 0.47 + SW * k * 1.29), y = tall ? Math.max(P.y + (SH * P.k) / 2, m.teamRoom + 24 + (SH * k) / 2) : P.y + (SH * P.k) / 2, d = SW * k; TEAM = [[0, 0, 1], [-0.84, 0.045, 0.86], [0.84, 0.045, 0.86], [1.56, 0.09, 0.73]].map(([dx, dy, z]) => ({ k: k * z, x: x + dx * d - (SW * k * z) / 2, y: y + dy * SH * k - (SH * k * z) / 2 })); }
    if (tall) { const room = H - m.claimFoot, k = Math.min((W * 0.92) / 312, Math.max(0.5, (room - 10) / 266)); FAN = { k, x: W / 2 - 196 * k, y: m.claimFoot + 8 + Math.max(0, (room - 266 * k) / 2) - 160 * k }; } else { const k = Math.min((W * 0.4) / 312, (H * 0.52) / 262); FAN = { k, x: W * 0.77 - 196 * k, y: H * 0.655 - 293 * k }; }
  }

  /* ---------- Karte aller Karten ---------- */
  const MAIN = { "0,0": "libs", "1,0": "motion", "1,1": "curve", "1,2": "grab", "2,0": "window", "3,0": "notes", "4,0": "today" }, REST = { motion: { p: 1 }, curve: { p: 1 }, grab: { p: 0.45 }, window: { p: 1 }, notes: { p: 1 }, libs: { t: 0 }, today: { p: 0.36 }, where: { t: 0 } };
  const ROWBG = [C.green, C.wine, C.olive, C.khaki, C.pink], cellBg = (r, c) => mix(ROWBG[r], C.ink, r === 1 && c < 3 ? [0, 0.22, 0.4][c] : Math.min(0.42, c * 0.09));
  const paint = (q, r, c, o) => { const n = MAIN[`${r},${c}`]; if (n) D.screen(q, n, tx, { ...REST[n], ...o }); else { const [topic, list] = tx.map[r]; D.smallScreen(q, topic, list[c], cellBg(r, c), (r * 4 + c * 3 + (r > 2 ? 1 : 0)) % 10); } };
  function sprite(r, c) { const key = `${r},${c}`; let s = sprites.get(key); if (!s) { const k = MAP.k * ratio * 1.15; s = document.createElement("canvas"); s.width = Math.ceil(SW * k); s.height = Math.ceil(SH * k); const q = s.getContext("2d"); q.scale(k, k); rr(q, 0, 0, SW, SH, 46); q.clip(); paint(q, r, c); sprites.set(key, s); } return s; }
  const cam = (s) => { const z = e(s, "out"), k = geo(P.k, MAP.k, z), q = (k - P.k) / (MAP.k - P.k || 1), pan = smooth(span(s, T.out[0] + (T.out[1] - T.out[0]) * 0.7, T.types[0])); return { k, x: lerp(P.x, MAP.x, q) - pan * MAP.px * k * (tall ? 0.6 : 0.3), y: lerp(P.y, MAP.y, q), q }; };
  const under = (y, lim = MAP.lim) => ramp(y, lim - 60, lim); // nichts läuft unter Kopf oder Text
  const cell = (v, r, c) => ({ x: v.x + c * MAP.px * v.k, y: v.y + (r - 2) * MAP.py * v.k, k: v.k });
  const ROUTE = [[1, 0], [1, 2], [1.5, 2], [1.5, 0], [2, 0], [2, 1], [2.5, 1], [2.5, 0], [3, 0], [3, 2]];
  function route(v, k, a) {
    const pt = ([r, c]) => [v.x + (c * MAP.px + SW / 2) * v.k, v.y + ((r - 2) * MAP.py + SH / 2) * v.k], pts = ROUTE.map(pt), len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), sum = len.reduce((x, y) => x + y, 0); let left = sum * k, head = pts[0]; const go = [pts[0]];
    const top = v.y - 1 * MAP.py * v.k; for (let i = 0; i < len.length && left > 0; i++) { const f = Math.min(1, left / len[i]); head = rl(pts[i], pts[i + 1], f); go.push(head); left -= len[i]; }
    return { draw() { g.globalAlpha = a; g.beginPath(); go.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.lineWidth = tall ? 3.5 : 5; g.lineJoin = g.lineCap = "round"; g.strokeStyle = C.paper; g.stroke(); g.globalAlpha = 1; }, head };
  }

  /* ---------- Der Film ---------- */
  function render(s, t) {
    g.setTransform(ratio, 0, 0, ratio, 0, 0); aim = aim.map((v, i) => v + (ptr[i] - v) * 0.06);
    const r = { clip: {}, bar: () => C.paper, slots: null }, cut = (name, t = 0, rr = 0, b = 0, l = 0) => (r.clip[name] = `inset(${t.toFixed(1)}px ${rr.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px)`), two = (L, a, b) => (r.bar = (x) => (x < L ? a : b));

    const nh = m.nav; if (s < T.side1[0]) { /* Die ganze Seite ist die Karte, dann schrumpft sie auf das Gerät */
      const k = e(s, "shrink"), up = e(s, "lift"), R = up > 0 ? rl([P.x, P.y, SW * P.k, SH * P.k], [0, 0, W, H], up) : rl([0, 0, W, H], [P.x, P.y, SW * P.k, SH * P.k], k), bez = 9 * P.k * ramp(R[1], 40, 78), rad = SR * P.k * (up > 0 ? 1 - up : k);
      const zk = geo(HERO.k, P.k, k), zq = Math.abs(HERO.k - P.k) < 0.02 ? k : (zk - HERO.k) / (P.k - HERO.k), sx = lerp(HERO.x, P.x, zq), sy = lerp(HERO.y, P.y, zq) - up * (P.y + 480 * P.k), top = up > 0 ? lerp(P.y + 467 * P.k, 0, up) : lerp(H + 40, P.y + 467 * P.k, io(k * 1.05));
      fill(C.paper); rr(g, R[0] - bez, R[1] - bez, R[2] + 2 * bez, R[3] + 2 * bez, rad ? rad + bez : 0, "#0B0A09"); g.save(); rr(g, ...R, rad, C.wine); g.clip();
      at(sx, sy, zk, () => { D.scene(g, "motion", tx, { t, floor: 5000, lean: aim.map((v) => v * 26 * (1 - k)) }); });
      const ui = ramp(k, 0.62, 0.95) * (1 - ramp(up, 0, 0.3)); if (ui > 0) { g.globalAlpha = ui; at(P.x, P.y, P.k, () => { D.status(g, C.paper); D.header(g, tx.cards.motion, C.paper); }); }
      g.globalAlpha = 1; fill(C.paper, R[0], top, R[2], H + 50 - top + R[1]);
      if (k > 0.4) at(P.x, P.y + (top - (P.y + 467 * P.k)) * (up > 0 ? 0.35 : 1), P.k, () => { D.panel(g, tx.cards.motion, 467, tx, { a: 1 - ramp(up, 0, 0.32), use: up > 0 ? 0 : 1 }); const a = 1 - ramp(up, 0, 0.3); if (a > 0) { g.globalAlpha = a; D.buttons(g, tx); D.tabbar(g, tx, 0); g.globalAlpha = 1; } });
      g.restore(); if (up > 0) flight(up, 0);
      cut("hero", R[1], W - R[0] - R[2], H - R[1] - R[3], R[0]); tall ? cut("one", 0, 0, H - R[1] + 9 * P.k) : cut("one", 0, W - R[0] + 9 * P.k);
      r.bar = (x) => (x > R[0] && x < R[0] + R[2] && R[1] < nh / 2 ? (top < nh / 2 ? C.paper : C.wine) : C.paper);
      return r;
    }
    if (s < T.up[0]) { /* Seitwärts: tiefer in dasselbe Thema */
      const a = e(s, "side1"), b = e(s, "side2"), pc = span(s, T.side1[0] + 0.45, T.deep1[1]), pg = span(s, T.side2[0] + 0.3, T.up[0]);
      if (b <= 0) { const L = W * (1 - a); fill(C.paper); if (a < 1) flight(1, L - W); fill(C.wine2, L, 0, W - L + 1); phone({ ...P, x: P.x + L }, () => D.screen(g, "curve", tx, { p: pc })); if (a < 1) touch(P.x + L + 90 * P.k, P.y + 640 * P.k, a); cut("side", 0, 0, 0, L); r.clip.said = `translate:${(L - W).toFixed(1)}`; two(L, C.paper, C.wine2); return r; }
      const L = W * (1 - b), u = clamp((L - P.x) / P.k, 0, SW); fill(C.wine2); fill(C.wine3, L, 0, W - L + 1);
      phone(P, () => { if (u > 0) at(u - SW, 0, 1, () => D.screen(g, "curve", tx, { p: 1 })); if (u < SW) at(u, 0, 1, () => D.screen(g, "grab", tx, { p: pg })); }); if (b < 1) touch(P.x + lerp(330, 70, 1 - u / SW) * P.k, P.y + 640 * P.k, 1 - u / SW); two(L, C.wine2, C.wine3); return r;
    }
    if (s < T.out[0]) { /* Hoch: das nächste Thema */
      const a = e(s, "up"), L = H * (1 - a), v = clamp((L - P.y) / P.k, 0, SH), pw = smooth(span(s, T.up[0] + 0.4, T.fall[1] - 0.05)); fill(C.wine3); fill(C.olive, 0, L, W, H - L + 1);
      phone(P, () => { if (v > 0) at(0, v - SH, 1, () => D.screen(g, "grab", tx, { p: 1 })); if (v < SH) at(0, v, 1, () => D.screen(g, "window", tx, { p: pw })); }); if (a < 1) touch(P.x + 200 * P.k, P.y + lerp(700, 330, 1 - v / SH) * P.k, 1 - v / SH);
      cut("side", 0, 0, H - L); cut("next", L); r.bar = () => (L < 36 ? C.olive : C.wine3); return r;
    }
    if (s < T.full[0]) { /* Kamera zieht auf: die Ebene aller Karten, dann vier davon */
      const v = cam(s), z = e(s, "out"), y = e(s, "types"), R = rl([0, 0, W, H], [v.x, v.y, SW * v.k, SH * v.k], io(z * 1.45)); fill(C.ink); if (z < 1) rr(g, ...R, 46 * v.k * z, C.olive);
      const k = clamp((s - T.out[0] - 0.45) / (T.types[0] - T.out[0] - 0.5)), way = route(v, k, ramp(z, 0.84, 1) * (1 - ramp(y, 0, 0.3))), four = { "1,0": 0, "0,0": 1, "4,0": 2, "3,0": 3 }; if (y < 0.4) way.draw();
      const live = span(s, T.types[1] - 0.2, T.full[0]);
      for (let i = 0; i < 5; i++) for (let c = 0; c < 6; c++) { const q = cell(v, i, c); if (q.x > W + 40 || q.x + SW * q.k < -40 || q.y > H + 40 || q.y + SH * q.k < -40) { if (y <= 0 || !(`${i},${c}` in four)) continue; } if (y > 0 && `${i},${c}` in four) continue;
        g.globalAlpha = (y > 0 ? 1 - ramp(y, 0, 0.5) : 1) * (i === 2 && c === 0 ? 1 : ramp(z, 0.06, 0.4) * under(q.y)); if (g.globalAlpha <= 0) continue;
        if (i === 2 && c === 0 && z < 1) { const b = 9 * (1 - z) * q.k, rad = lerp(SR, 46, z) * q.k; if (b > 0.1) rr(g, q.x - b, q.y - b, SW * q.k + 2 * b, SH * q.k + 2 * b, rad + b, "#0B0A09"); g.save(); rr(g, q.x, q.y, SW * q.k, SH * q.k, rad); g.clip(); at(q.x, q.y, q.k, () => D.screen(g, "window", tx, { p: 1 })); g.restore(); } else g.drawImage(sprite(i, c), q.x, q.y, SW * q.k, SH * q.k); }
      g.globalAlpha = 1; if (k > 0 && y < 0.35 && z > 0.5) { const a = ramp(z, 0.84, 1) * (1 - ramp(y, 0, 0.3)); g.globalAlpha = a; D.finger(g, ...way.head, tall ? 8 : 12); g.globalAlpha = 1; }
      if (y > 0) { r.slots = []; Object.entries(four).forEach(([key, n]) => { const [i, c] = key.split(",").map(Number), q = cell(v, i, c), to = SLOTS[n], d = io((y - n * 0.04) / 0.88), kk = geo(q.k, to.k, d), dq = Math.abs(to.k - q.k) < 0.01 ? d : (kk - q.k) / (to.k - q.k), x = lerp(q.x, to.x, dq), yy = lerp(q.y, to.y, dq), h = lerp(SH, to.h, d); g.globalAlpha = under(yy, lerp(MAP.lim, m.nav, d)); if (g.globalAlpha <= 0) return r.slots.push({ x: 0, y: 0, w: SW * to.k, k: 0 }); g.save(); rr(g, x, yy, SW * kk, h * kk, lerp(46, 40, d) * kk); g.clip(); const name = MAIN[key]; at(x, yy, kk, () => D.screen(g, name, tx, { ...REST[name], use: 1 - d, top: name === "libs" ? lerp(446, 467, d) : undefined, ...(name === "today" ? { p: 0.36 + live * 0.5 } : name === "libs" ? { t: live * 3 } : name === "motion" ? { p: 1 - Math.sin(live * Math.PI) * 0.8 } : {}) })); g.restore(); r.slots.push({ x: to.x, y: to.y + to.h * to.k, w: SW * to.k, k: ramp(d, 0.8, 1) }); g.globalAlpha = 1; }); }
      r.bar = () => (z < 0.5 && R[1] < 30 ? C.olive : C.ink); return r;
    }
    if (s < T.gold[0]) { /* Anwendung wird zur ganzen Fläche, aus dem Vergleich wird das Suchfeld */
      const f = e(s, "full"), p = f < 1 ? 1 - io(f * 1.4) : span(s, T.order[0] + 0.04, T.order[1]), q = e(s, "pill"), ty = span(s, ...T.typing), o = e(s, "open"), slot = SLOTS[3];
      if (f < 1) { fill(C.ink); r.slots = SLOTS.map((v) => ({ x: v.x, y: v.y + v.h * v.k, w: SW * v.k, k: 1 - ramp(f, 0, 0.25) })); [["motion", 0], ["libs", 1], ["today", 2]].forEach(([n, i]) => { const v = SLOTS[i]; g.save(); rr(g, v.x, v.y, SW * v.k, v.h * v.k, 40 * v.k); g.clip(); at(v.x, v.y, v.k, () => D.screen(g, n, tx, { ...REST[n], use: 0, top: n === "libs" ? 467 : undefined, ...(n === "today" ? { p: 0.86 } : n === "libs" ? { t: 3 } : {}) })); g.restore(); }); } else fill(C.khaki);
      const kk = geo(slot.k, NOTE.k, f), zq = Math.abs(NOTE.k - slot.k) < 0.01 ? f : (kk - slot.k) / (NOTE.k - slot.k), nx = lerp(slot.x, NOTE.x, zq), ny = lerp(slot.y, NOTE.y, zq), R = rl([slot.x, slot.y, SW * slot.k, slot.h * slot.k], [0, 0, W, H], f);
      if (f < 1) { g.save(); rr(g, ...R, 40 * slot.k * (1 - f), C.khaki); g.clip(); at(nx, ny, kk, () => D.scene(g, "notes", tx, { p, floor: 5000 })); const a = 1 - ramp(f, 0, 0.3), top = lerp(slot.y + 467 * slot.k, H + 10, io(f * 1.2)); fill(C.paper, R[0], top, R[2], H + 20); if (a > 0) { g.globalAlpha = a; at(slot.x, slot.y, slot.k, () => { D.header(g, tx.cards.notes, C.ink); D.status(g, C.ink); }); at(slot.x, slot.y + top - (slot.y + 467 * slot.k), slot.k, () => { D.panel(g, tx.cards.notes, 467, tx, { a, use: 0 }); g.globalAlpha = a; D.buttons(g, tx); D.tabbar(g, tx, 0); }); g.globalAlpha = 1; } g.restore(); r.bar = (x) => (x > R[0] && x < R[0] + R[2] && R[1] < 38 ? C.khaki : C.ink); return r; }
      r.bar = () => C.khaki; if (q <= 0) { at(NOTE.x, NOTE.y, NOTE.k, () => D.scene(g, "notes", tx, { p, floor: 5000 })); return r; }
      // Suchfeld, dann der Feed dazu
      const L = H * (1 - o); if (o > 0) { fill(C.green, 0, L, W, H - L + 1); phone({ ...P2, y: P2.y + L }, () => D.screen(g, "libs", tx, { t: lib(t), hide: 1 - ramp(o, 0.86, 1) })); r.bar = () => (L < 36 ? C.green : C.khaki); }
      const box = rl([NOTE.x + 17 * NOTE.k, NOTE.y + 149 * NOTE.k, 357 * NOTE.k, 240 * NOTE.k], PILL, q), rad = lerp(24 * NOTE.k, PILL[3] / 2, q), size = tall ? 23 : 32, goalX = P2.x + 41.5 * P2.k, goalY = P2.y + L + 79.5 * P2.k, h = io(o * 1.0);
      const tpos = [PILL[0] + PILL[3] * 0.95, PILL[1] + PILL[3] / 2 + size * 0.35], cx = lerp(tpos[0], goalX, h), cy = lerp(tpos[1], goalY, h), fs = geo(size, 14.5 * P2.k, h);
      if (o < 1) { const B = h > 0 ? rl(PILL, [P2.x + 14 * P2.k, P2.y + L + 60 * P2.k, 160 * P2.k, 28 * P2.k], h) : box; g.globalAlpha = 1 - ramp(h, 0.45, 0.9); g.save(); rr(g, ...B, h > 0 ? B[3] / 2 : rad, C.paper); g.clip(); if (q < 1) fill(C.ink, B[0], B[1], B[2] * 0.5 * (1 - io(q * 1.25)), B[3]); g.restore(); g.globalAlpha = 1;
        if (q < 0.5) { g.save(); rr(g, ...box, rad); g.clip(); at(NOTE.x, NOTE.y, NOTE.k, () => D.scene(g, "notes", tx, { p: 1, floor: 5000, box: false, off: ramp(q, 0, 0.3) })); g.restore(); }
        const ia = ramp(q, 0.75, 1), col = mix(C.ink, C.paper, ramp(h, 0.5, 0.8)); if (ia > 0) { g.globalAlpha = ia; const ik = lerp(PILL[3] / 44, P2.k, h); D.icons.find(g, lerp(PILL[0] + PILL[3] * 0.55, P2.x + 27 * P2.k, h), lerp(PILL[1] + PILL[3] / 2, P2.y + L + 74 * P2.k, h), col, ik, 1.8); const n = Math.round(ty * tx.query.length), str = tx.query.slice(0, n); if (n) text(g, str, cx, cy, fs, 600, col, { track: -0.015 * (1 - h) }); if (h < 0.4) { g.font = D.font(fs, 600); const cw = n ? g.measureText(str).width * 0.985 : 0; g.globalAlpha = ia * (1 - h * 2.5) * (ty > 0 && ty < 1 ? 1 : Math.sin(t * 5) > -0.2 ? 1 : 0.15); rr(g, cx + cw + 4, cy - fs * 0.86, Math.max(3, fs * 0.1), fs * 1.12, 2, C.blue); } g.globalAlpha = 1; } }
      cut("search", 0, 0, H - L); cut("search2", L); return r;
    }
    if (s < T.profile[0]) { /* Eine Karte tiefer: dieselben Bausteine ordnen sich neu */
      const a = e(s, "gold"), L = W * (1 - a), u = clamp((L - P2.x) / P2.k, 0, SW), b = span(s, ...T.bars); fill(C.green); fill(C.gold, L, 0, W - L + 1);
      phone(P2, () => { g.save(); g.beginPath(); g.rect(0, 0, u, SH); g.clip(); D.screen(g, "libs", tx, { empty: 1 }); g.restore(); g.save(); g.beginPath(); g.rect(u, 0, SW, SH); g.clip(); D.screen(g, "where", tx, { empty: 1 }); g.restore(); D.scene(g, "libs", tx, { t: lib(t), m: span(a, 0.12, 0.92) }); }); if (a > 0 && a < 1) touch(P2.x + lerp(330, 70, 1 - u / SW) * P2.k, P2.y + 640 * P2.k, 1 - u / SW);
      if (b > 0) stripes(b, 0); cut("search2", 0, W - L); cut("where", 0, 0, 0, L); two(L, C.green, C.gold); if (b > 0.3) { const x0 = -W + W * io(b / 0.64); r.bar = (x) => (x < x0 + W ? C.green : C.gold); } return r;
    }
    if (s < T.team[0]) { const a = span(s, ...T.profile); fill(C.paper); phone(P2, () => D.profile(g, tx, { level: Math.round(14 * smooth(a * 1.3 - 0.3)), bars: [0, 0, 0, 0], n: [Math.round(38 * smooth(a * 1.3 - 0.3)), Math.round(21 * smooth(a * 1.3 - 0.3))], big: 1 + 0.9 * smooth(a * 4 - 1.6) * (1 - smooth((s - T.level[0] - 0.1) / 0.3)) })); stripes(1, a); r.bar = () => (a < 0.3 ? C.green : C.paper); return r; }
    if (s < T.rows[1]) { /* Ein Team, viele Profile. Danach wird ein Screen zur Seite mit den Fragen */
      const a = e(s, "team"), b = e(s, "rows"), c0 = [P2.x + (SW * P2.k) / 2, P2.y + (SH * P2.k) / 2], far = Math.hypot(Math.max(c0[0], W - c0[0]), Math.max(c0[1], H - c0[1])) + 10; fill(C.paper); if (a < 1) dot(g, ...c0, far * io(a * 1.15), C.petrol); else fill(C.petrol);
      const who = [["Mara", 14, 38, 21, [1, 1, 1, 1]], ["Emil", 9, 12, 8, [0.42, 1.1, 0.7, 0.55]], ["Jonas", 22, 61, 47, [0.8, 1.28, 1.05, 1.2]], ["Aylin", 6, 9, 3, [0.5, 0.62, 0.95, 0.4]]];
      [3, 1, 2].forEach((i) => { const d = spring(clamp((a - 0.3 - (i > 2 ? 0.12 : 0)) / 0.6)) , to = TEAM[i]; if (a < 0.28) return; const q = { k: lerp(TEAM[0].k * 0.8, to.k, d), x: lerp(TEAM[0].x + SW * TEAM[0].k * 0.1, to.x, d), y: lerp(TEAM[0].y + SH * TEAM[0].k * 0.1, to.y, d) }; phone(q, () => D.profile(g, tx, { name: who[i][0], level: who[i][1], n: [who[i][2], who[i][3]], bars: who[i][4] })); });
      const M = { k: lerp(P2.k, TEAM[0].k, a), x: lerp(P2.x, TEAM[0].x, a), y: lerp(P2.y, TEAM[0].y, a) };
      if (b <= 0) phone(M, () => D.profile(g, tx)); else { const R = rl([M.x, M.y, SW * M.k, SH * M.k], [0, 0, W, H], b), bz = 9 * M.k * ramp(R[1], 40, 78); rr(g, R[0] - bz, R[1] - bz, R[2] + 2 * bz, R[3] + 2 * bz, SR * M.k * (1 - b) + (b < 1 ? bz : 0), "#0B0A09"); g.save(); rr(g, ...R, SR * M.k * (1 - b), C.paper); g.clip(); if (b < 0.4) { const zz = 1 + b * 0.5; at(M.x - (zz - 1) * 196 * M.k, M.y - (zz - 1) * 430 * M.k, M.k * zz, () => D.profile(g, tx, { a: 1 - ramp(b, 0.02, 0.36) })); } g.restore(); tall ? cut("teams", 0, 0, Math.max(0, H - R[1] + bz)) : cut("teams", 0, Math.max(0, W - R[0] + bz)); cut("faq", R[1], W - R[0] - R[2], H - R[1] - R[3], R[0]); r.bar = (x) => (R[1] < 38 && x > R[0] && x < R[0] + R[2] ? C.paper : C.petrol); }
      if (b <= 0) r.bar = (x) => (Math.hypot(x - c0[0], 38 - c0[1]) < far * io(a * 1.15) ? C.petrol : C.paper); return r;
    }
    fill(C.paper); r.bar = () => C.paper;
    if (s >= T.flood[0]) { /* Der blaue Punkt der Marke wird zur Bühne für das Ende */
      const a = span(s, ...T.flood), [dx, dy, dr] = m.dot(), far = Math.hypot(Math.max(dx, W - dx), Math.max(dy, H - dy)) + 20, R = lerp(dr, far, a * a * (2 - a)), c = span(s, T.flood[1] - 0.25, T.claim[1]); if (a < 1) dot(g, dx, dy, R, C.blue); else fill(C.blue);
      r.clip.claim = a < 1 ? `circle(${R.toFixed(1)}px at ${dx.toFixed(1)}px ${dy.toFixed(1)}px)` : "none"; r.clip.faq = a < 1 ? `path(evenodd,"M0 0H${W}V${H}H0Z M${(dx - R).toFixed(1)} ${dy.toFixed(1)}a${R.toFixed(1)} ${R.toFixed(1)} 0 1 0 ${(2 * R).toFixed(1)} 0a${R.toFixed(1)} ${R.toFixed(1)} 0 1 0 ${(-2 * R).toFixed(1)} 0Z")` : "inset(100%)";
      r.bar = (x) => (Math.hypot(x - dx, 38 - dy) < R ? C.blue : C.paper);
      if (c > 0) { const f = e(s, "foot"), u = spring(c), fan = [C.ink, C.wine, C.green, C.gold, C.paper]; g.save(); if (a < 1) { g.beginPath(); g.arc(dx, dy, R, 0, 7); g.clip(); } at(FAN.x, FAN.y - f * (tall ? 0 : 30), FAN.k, () => fan.forEach((col, i) => { const v = Math.min(i / 4, u * (i === 4 ? 1 : 1.05)); if (i && u * 4 < i * 0.12) return; const b = D.trailBox(i === 4 ? u : v); b[0] += aim[0] * 14 * (i / 4); b[1] += aim[1] * 14 * (i / 4); if (i === 4) { rr(g, ...b, col); const k = ramp(u, 0.5, 0.95); g.globalAlpha = k; D.dot(g, b[0] + b[2] * 0.255, b[1] + b[3] * 0.213, b[2] * 0.12, C.blue); rr(g, b[0] + b[2] * 0.13, b[1] + b[3] * 0.77, b[2] * 0.735 * k, b[3] * 0.055, 9, C.ink); rr(g, b[0] + b[2] * 0.13, b[1] + b[3] * 0.864, b[2] * 0.465 * k, b[3] * 0.055, 9, C.mute); g.globalAlpha = 1; } else rr(g, ...b, col); })); g.restore(); }
    }
    return r;
  }
  const lib = (t) => t;
  // Der Punkt zeigt den Finger, solange gewischt wird
  function touch(x, y, k) { const a = Math.sin(clamp(k) * Math.PI); if (a <= 0.02) return; g.globalAlpha = smooth(a * 2.2); D.finger(g, x, y, (tall ? 19 : 24) * P.k * lerp(1.35, 1, smooth(a * 2.2)) + 3); g.globalAlpha = 1; }
  // Der Nutzensatz löst sich Wort für Wort aus der Karte und wird groß
  function flight(k, shift) {
    const str = tx.cards.motion.use, fam = "Inter Display", trk = -0.038, small = D.wrap(g, str, 15.5, 600, 356), n = D.wrap(g, tx.cards.motion.idea, 15.5, 400, 356).lines, y0 = 467 + 56 + 75 + n * 21.3 + 10.5; let size = tall ? Math.min(W * 0.132, H * 0.08) : Math.min(W * 0.078, H * 0.14); const max = W - 2 * m.edge; while (D.wrap(g, str, size, 600, max, fam, trk).lines * size * 1.05 > H - (tall ? 190 : 240)) size *= 0.95; const big = D.wrap(g, str, size, 600, max, fam, trk), lh = size * 1.05;
    const by = (H - big.lines * lh) / 2 + size * 0.86 + (tall ? 20 : 26); small.forEach(([word, x, l], i) => { const d = io((k - 0.06 - (i / small.length) * 0.26) / 0.64), [, X, Ln] = big[i], a = [P.x + (19 + x) * P.k, P.y + (y0 + l * 21.3) * P.k], b = [m.edge + X, by + Ln * lh], q = geo(15.5 * P.k, size, d), arc = Math.sin(d * Math.PI) * (tall ? -20 : -46); text(g, word, lerp(a[0], b[0], d) + shift, lerp(a[1], b[1], d) + arc, q, 600, C.ink, { track: trk * d, fam }); });
  }
  // Vier Themenfelder füllen das Bild und werden zu den Balken im Profil
  function stripes(b, a) {
    const max = Math.min(tall ? W * 0.098 : H * 0.13, 200); let size = max; g.font = D.font(100, 600, "Inter Display"); const widest = Math.max(...tx.topics.map((n) => g.measureText(n).width)); size = Math.min(max * (tall ? 1.25 : 1.1), ((W - 2 * m.edge) * 100) / widest);
    D.BARS.forEach(([w, c], i) => { const k = io((b - i * 0.12) / 0.64), d = io((a - (3 - i) * 0.05) / 0.7), x = -W * (1 - k), from = [x, (i * H) / 4, W, H / 4 + 1], R = rl(from, [P2.x, P2.y + (221 + i * 64) * P2.k, w * P2.k, 57 * P2.k], d); if (k <= 0) return; const rad = 14 * P2.k * d, on = D.on(c); g.save(); rr(g, ...R, [0, rad, rad, 0], c); g.clip(); const fs = geo(size, 18.3 * P2.k, d), xx = lerp(x + m.edge, P2.x + 19 * P2.k, d), yy = lerp(tall ? R[1] + R[3] / 2 + fs * 0.355 : R[1] + R[3] - fs * 0.26, R[1] + R[3] / 2 + fs * 0.355, d); text(g, tx.topics[i], xx, yy, fs, 600, on, { track: lerp(-0.035, -0.015, d), fam: d > 0.6 ? "Inter" : "Inter Display" }); g.restore(); });
  }
  return { render, resize, setRatio(v) { ratio = v; }, setPointer(p) { ptr = p ? [(p.x / W) * 2 - 1, (p.y / H) * 2 - 1] : [0, 0]; }, warm() { for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) if (!(r === 2 && c === 0)) { if (!sprites.has(`${r},${c}`)) { sprite(r, c); return true; } } return false; }, get layout() { return { P, HERO, NOTE, PILL, MAP, SLOTS, TEAM, FAN }; } };
}
