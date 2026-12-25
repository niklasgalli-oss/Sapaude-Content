// Die App als flache Zeichnung. Alle Maße in App-Punkten: ein Screen ist 392 x 851.
import { C } from "./cards.js";
export const SW = 392, SH = 851, SR = 58;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, io = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
export const out = (x) => 1 - Math.pow(1 - clamp(x), 3), ramp = (s, a, b) => smooth((s - a) / (b - a));
export const spring = (x) => { x = clamp(x); return x >= 1 ? 1 : 1 - Math.exp(-6.2 * x) * Math.cos(7.4 * x) * (1 - x * x * x); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(lerp(v, y[i], k)).toString(16).padStart(2, "0")).join(""); };
export const lum = (h) => { const [r, g, b] = hex(h).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const on = (bg) => (lum(bg) > 0.2 ? C.ink : C.paper);

export function rr(g, x, y, w, h, r, fill) { if (w <= 0 || h <= 0) return; g.beginPath(); g.roundRect(x, y, w, h, Array.isArray(r) ? r : Math.max(0, Math.min(r, w / 2, h / 2))); if (fill) { g.fillStyle = fill; g.fill(); } }
export function dot(g, x, y, r, fill) { if (r <= 0) return; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); }
const line = (g, pts, w, c, dash) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.strokeStyle = c; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); };

/* Text mit Laufweite. Ohne letterSpacing im Browser wird Zeichen für Zeichen gesetzt. */
const NATIVE = typeof CanvasRenderingContext2D !== "undefined" && "letterSpacing" in CanvasRenderingContext2D.prototype;
export const font = (size, w = 400, fam = "Inter") => `${w} ${size}px ${fam}, sans-serif`;
export function text(g, str, x, y, size, w, fill, { track = 0, align = "left", fam } = {}) {
  g.font = font(size, w, fam); g.fillStyle = fill; g.textBaseline = "alphabetic"; g.textAlign = "left"; const t = track * size;
  if (NATIVE) g.letterSpacing = `${t}px`;
  const wide = align === "left" ? 0 : g.measureText(str).width + (NATIVE ? -t : t * (str.length - 1)); x -= align === "center" ? wide / 2 : align === "right" ? wide : 0;
  if (NATIVE || !t) g.fillText(str, x, y); else for (let i = 0; i < str.length; i++) g.fillText(str[i], x + g.measureText(str.slice(0, i + 1)).width - g.measureText(str[i]).width + i * t, y);
  if (NATIVE) g.letterSpacing = "0px";
}
const wraps = new Map();
export function wrap(g, str, size, w, max, fam, track = 0) { // [[Wort, x, Zeile], ...]
  const key = `${str}|${size}|${w}|${max}|${fam}`; if (wraps.has(key)) return wraps.get(key);
  g.font = font(size, w, fam); const sp = g.measureText(" ").width + track * size, res = []; let x = 0, l = 0;
  for (const word of str.split(" ")) { const m = g.measureText(word).width + track * size * word.length; if (x && x + m > max) { x = 0; l++; } res.push([word, x, l, m]); x += m + sp; }
  res.lines = l + 1; wraps.set(key, res); return res;
}
export function para(g, str, x, y, size, w, fill, max, lh) { const p = wrap(g, str, size, w, max), rows = []; p.forEach(([word, , l]) => (rows[l] = rows[l] ? rows[l] + " " + word : word)); rows.forEach((row, i) => text(g, row, x, y + i * lh, size, w, fill)); return p.lines; }

/* ---------- Szenen ---------- */
const KEYS = [[41, 359, 62, 50, 14], [79, 318, 95, 103, 15], [114, 267, 125, 151, 16], [145, 216, 151, 193, 17], [174, 165, 177, 233, 19]];
export function trailBox(u) { const f = clamp(u) * 4, i = Math.min(3, Math.floor(f)), k = f - i; const b = KEYS[i].map((v, n) => lerp(v, KEYS[i + 1][n], k)); if (u > 1) { b[0] += (u - 1) * 60; b[1] -= (u - 1) * 70; b[2] += (u - 1) * 40; b[3] += (u - 1) * 60; } return b; }
function face(g, [x, y, w, h], k, mark, a = 1) { g.globalAlpha *= a; dot(g, x + w * 0.255, y + h * 0.213, w * 0.12, mark); rr(g, x + w * 0.13, y + h * 0.77, w * 0.735 * k, h * 0.055, 9, C.ink); rr(g, x + w * 0.13, y + h * 0.864, w * 0.465 * k, h * 0.055, 9, C.mute); g.globalAlpha /= a || 1; }
export const trailU = (t) => { const c = t % 7.5; return c < 1.5 ? spring(c / 1.5) : c > 6.4 ? 1 - io((c - 6.4) / 1) : 1; };
function trail(g, u, bg, lean, { x0, s, n }) {
  const put = (v) => { const b = trailBox(v), c = [lerp(x0, 174, v), 0, lerp(62, 177, v), lerp(62, 233, v), b[4]]; c[1] = 398 - c[3]; const q = b.map((a, i) => lerp(a, c[i], s)); if (v > 1) { q[2] = b[2]; q[3] = b[3]; q[0] = b[0]; q[1] = b[1]; } q[0] += lean[0] * v; q[1] += lean[1] * v; return q; };
  for (let j = 0; j < n; j++) { const v = j / n, own = Math.abs(v * 4 - Math.round(v * 4)) < 0.01, a = (j ? lerp(0.1, 0.44, v) * ramp(u, v - 0.02, v + 0.14) : 1) * (own ? 1 : s); if (a <= 0) continue; g.globalAlpha *= a; rr(g, ...put(v), j ? C.paper : C.ink); g.globalAlpha /= a; }
  const b = put(u), m = ramp(u, 0, 0.16), f = ramp(u, 0.55, 0.95); if (m > 0) rr(g, ...b, mix(C.ink, C.paper, m)); if (f > 0) face(g, b, f, bg, f);
}
const S = {
  // Das Element zieht seine Spur vom kleinen Quadrat zur Karte
  // wide: im Querformat reicht die Spur über die ganze Breite, x0 ist ihr Anfang, s 1 = gestreckt, 0 = wie auf der Karte
  motion(g, { t = 0, p, bg = C.wine, lean = [0, 0], wide }) {
    const u = p ?? trailU(t); if (wide?.s > 0) return trail(g, u, bg, lean, wide);
    const L = (b, d) => [b[0] + lean[0] * d, b[1] + lean[1] * d, b[2], b[3], b[4]];
    rr(g, ...L(KEYS[0], 0), C.ink);
    [1, 2, 3].forEach((i) => { const a = [0, 0.15, 0.27, 0.41][i] * ramp(u, i / 4 - 0.02, i / 4 + 0.2); if (a <= 0) return; g.globalAlpha = a; rr(g, ...L(KEYS[i], i / 4), C.paper); g.globalAlpha = 1; });
    const b = L(trailBox(u), Math.min(1, u)), m = ramp(u, 0, 0.16); if (m > 0) { rr(g, ...b, mix(C.ink, C.paper, m)); const f = ramp(u, 0.55, 0.95); if (f > 0) face(g, b, f, bg, f); }
  },
  // Ease out: gleiche Zeit, immer kürzere Wege
  curve(g, { t = 0, p }) {
    const u = p ?? (() => { const c = t % 4.4; return clamp(c / 1.7); })(), x0 = 46, y0 = 372, w = 236, h = 216, X = (k) => x0 + w * k, Y = (k) => y0 - h * k, f = (k) => 1 - Math.pow(1 - k, 3);
    line(g, [[x0, Y(1) - 14], [x0, y0], [X(1) + 14, y0]], 3, "rgba(247,242,232,.35)"); line(g, [[x0, y0], [X(1), Y(1)]], 3, "rgba(247,242,232,.35)", [2, 10]);
    const pts = []; for (let i = 0; i <= 48; i++) { const k = (i / 48) * u; pts.push([X(k), Y(f(k))]); } line(g, pts, 9, C.paper);
    for (let i = 0; i <= 7; i++) if (i / 7 <= u + 0.001) { g.globalAlpha = 0.34; rr(g, 318, Y(f(i / 7)) - 14, 36, 28, 9, C.paper); g.globalAlpha = 1; }
    rr(g, 318, Y(f(u)) - 14, 36, 28, 9, C.paper); dot(g, X(u), Y(f(u)), 17, C.ink);
  },
  // Das Sheet folgt dem Finger, auch mitten in der Fahrt
  grab(g, { t = 0, p }) {
    const c = p ?? (t % 5) / 5, up = c < 0.3 ? out(c / 0.3) * 0.72 : c < 0.62 ? lerp(0.72, 0.34, io((c - 0.36) / 0.24)) : lerp(0.34, 1, spring((c - 0.62) / 0.3)), held = ramp(c, 0.26, 0.33) * (1 - ramp(c, 0.6, 0.66));
    const x = 101, y = 128, w = 190, h = 312, top = y + h - 26 - 196 * up; rr(g, x, y, w, h, 34, C.ink); g.save(); rr(g, x + 10, y + 10, w - 20, h - 20, 26); g.clip(); g.fillStyle = "#3A2A2C"; g.fillRect(x, y, w, h);
    [0, 1, 2].forEach((i) => rr(g, x + 28, y + 40 + i * 30, [104, 134, 76][i], 12, 6, "rgba(247,242,232,.22)")); rr(g, x + 10, top, w - 20, 320, 24, C.paper); rr(g, x + w / 2 - 20, top + 12, 40, 6, 3, C.mute); rr(g, x + 32, top + 40, 104, 14, 7, C.ink); rr(g, x + 32, top + 66, 72, 12, 6, C.mute); rr(g, x + 32, top + 100, w - 64, 46, 13, C.wine); g.restore();
    if (held > 0) { g.globalAlpha = held; finger(g, x + w - 38, top + 18, 21 + 5 * (1 - held)); g.globalAlpha = 1; }
  },
  // Was oben aus dem Fenster rutscht, ist nur noch eine gestrichelte Erinnerung
  window(g, { t = 0, p, tx }) {
    const base = p ?? 0.5 + 0.5 * Math.sin(t * 0.35), top = 323, shift = lerp(150, 0, base) , list = [[50, 194, 227, 44, 0, 1], [208, 252, 134, 44, 1], [50, 311, 210, 44, 0], [235, 370, 107, 44, 1], [50, 428, 169, 44, 0], [190, 487, 152, 44, 1], [50, 546, 200, 44, 0], [222, 605, 120, 44, 1]];
    rr(g, 26, top, 339, 260, [24, 24, 0, 0], C.paper);
    for (const [x, y0, w, h, me, label] of list) { const y = y0 + shift; if (y > top - h) { g.save(); g.beginPath(); g.rect(0, top, SW, 400); g.clip(); rr(g, x, y, w, h, 22, me ? C.ink : "#C3C0B8"); if (label) text(g, tx.bubble, x + 20, y + 29, 18.5, 600, C.ink, { track: -0.01 }); g.restore(); }
      if (y < top) { g.save(); g.beginPath(); g.rect(0, 0, SW, top); g.clip(); g.globalAlpha = clamp(1 - (top - y - 170) / 90) * (label ? 0.95 : 0.55); g.beginPath(); g.roundRect(x, y, w, h, 22); g.lineWidth = 2.6; g.lineCap = "round"; g.setLineDash([0.1, 7]); g.strokeStyle = C.paper; g.stroke(); g.setLineDash([]); if (label) { g.globalAlpha *= 0.75; text(g, tx.bubble, x + 20, y + 29, 18.5, 600, C.paper, { track: -0.01 }); } g.restore(); } }
  },
  // Notizen ordnen sich zum Protokoll. p: 0 = nur Vorher, 1 = beide Seiten
  notes(g, { p = 1, tx, off = 0, box = true }) {
    const x = 17, y = 149, w = 357, h = 240, mid = x + w * lerp(1, 0.5, io(p * 1.25)); if (box) { g.save(); rr(g, x, y, w, h, 24, C.paper); g.clip(); g.fillStyle = C.ink; g.fillRect(x, y, mid - x, h); g.restore(); }
    const vis = 1 - off; if (vis <= 0) return; g.globalAlpha = vis; text(g, tx.before, 39, 184, 20, 600, C.paper, { track: -0.02 });
    const wild = [[45, 217, 119, 211], [118, 211, 161, 218], [53, 243, 167, 249], [41, 268, 93, 261], [117, 273, 173, 278], [50, 301, 146, 296], [105, 328, 173, 320], [43, 333, 78, 338], [59, 360, 147, 363]];
    const wide = 1 - io(p * 1.25); wild.forEach(([a, b, c, d], i) => { const k = 1 + wide * 0.98, dx = 41 + (a - 41) * k, ex = 41 + (c - 41) * k; line(g, [[dx, b], [ex, d]], 10, "rgba(176,173,163,.92)"); });
    { const a = ramp(p, 0.56, 0.74); if (a > 0) { g.globalAlpha = vis * a; text(g, tx.after, 217, 184, 20, 600, C.ink, { track: -0.02 }); g.globalAlpha = vis; } }
    [0, 1, 2].forEach((r) => { const yy = 231 + r * 55, k = ramp(p, 0.42 + r * 0.13, 0.66 + r * 0.13); if (k > 0) { const s = spring(k); dot(g, 232, yy, 15 * s, C.ink); g.save(); g.translate(232, yy); g.scale(s, s); line(g, [[-5.5, 0.5], [-1.5, 4.5], [6, -4]], 3, C.paper); g.restore(); }
      [[wild[r * 3], [262, yy - 7, 262 + [87, 69, 80][r], yy - 7], C.ink], [wild[r * 3 + 1], [262, yy + 9, 262 + [48, 58, 37][r], yy + 9], C.mute]].forEach(([a, b, c], n) => { const q = io((p - 0.3 - r * 0.1 - n * 0.05) / 0.36); if (q <= 0) return; const arc = Math.sin(q * Math.PI) * -26; line(g, [[lerp(a[0], b[0], q), lerp(a[1], b[1], q) + arc], [lerp(a[2], b[2], q), lerp(a[3], b[3], q) + arc * 0.7]], 10, mix("#B0ADA3", c, q)); }); });
    g.globalAlpha = 1;
  },
  // Drei Werkzeuge, eine Bewegung. m: 0 = Übersicht, 1 = wohin passt welche
  libs(g, { t = 0, m = 0, tx }) {
    const k = io(m), a = [[15, 147, 114, 201, 14], [139, 147, 114, 201, 14], [270, 147, 99, 201, 30]], b = [[19, 185, 198, 224, 22], [19, 185, 198, 224, 22], [233, 185, 139, 224, 36]], L = (p, q) => p.map((v, i) => lerp(v, q[i], k));
    const names = ["GSAP", "Motion", "Animated"], to = [[41, 234, 155, 48], [41, 293, 155, 48], [244, 293, 117, 48]], fade = 1 - ramp(m, 0, 0.45);
    a.forEach((w, i) => { const r = L(w, b[i]); rr(g, ...r, C.ink); if (i < 2) [0, 1, 2].forEach((n) => dot(g, r[0] + lerp(14, 22, k) + n * lerp(11.5, 15, k), r[1] + lerp(15, 21, k), lerp(3.6, 4.6, k), "#7B7774")); else rr(g, r[0] + r[2] / 2 - lerp(16, 23, k), r[1] + lerp(11, 14, k), lerp(32, 46, k), lerp(9, 12, k), 6, "#7B7774"); });
    a.forEach((w, i) => { const x = w[0] + w[2] / 2 - 29.5, ys = [181, 240, 299]; if (fade > 0) { g.globalAlpha = fade; ys.forEach((y, n) => n && rr(g, x, y, 59, 39, 9, ["", "#6E6A67", "#403F3B"][n])); g.globalAlpha = 1; }
      const c = (t + i * 0.35) % 5.4, f = [(x) => io(x), (x) => spring(x), (x) => out(x)][i]; const yy = fade > 0 ? lerp(181, 299, c < 1.2 ? f(c / 1.2) : c < 2.7 ? 1 : c < 3.9 ? 1 - f((c - 2.7) / 1.2) : 0) : 181; const q = [x, lerp(181, yy, fade), 59, 39, 9], z = [...to[i], 14], d = io((m - i * 0.06) / 0.88), r = q.map((v, n) => lerp(v, z[n], d)); rr(g, ...r, C.paper);
      const lx = lerp(w[0] + w[2] / 2, to[i][0] + to[i][2] / 2, d), ly = lerp(380, to[i][1] + 33, d); const na = Math.max(1 - ramp(m, 0, 0.25), ramp(m, 0.72, 0.95)); if (na > 0) { g.globalAlpha = na; text(g, names[i], lx, ly, lerp(23, 24.5, d), 600, d > 0.62 ? C.ink : C.paper, { track: -0.025, align: "center" }); g.globalAlpha = 1; } });
    const w = ramp(m, 0.7, 1); if (w > 0) { g.globalAlpha = w; text(g, tx.web, 41, 391, 21.5, 600, "#B4B1A7", { track: -0.015 }); text(g, tx.app, 302.5, 391, 21.5, 600, "#B4B1A7", { track: -0.015, align: "center" }); g.globalAlpha = 1; }
  },
  // Der Tipp unterbricht die Fahrt, die Bewegung kehrt um
  today(g, { t = 0, p }) {
    const c = p ?? (t % 4.8) / 4.8, x0 = 44, x1 = 262, stop = 0.62, k = c < 0.3 ? out(c / 0.3) * stop * 0.96 + 0.02 : c < 0.42 ? stop : c < 0.8 ? lerp(stop, 0, spring((c - 0.42) / 0.38)) : 0, x = lerp(x0, x1, k), hit = clamp((c - 0.31) / 0.25), y = 226;
    g.globalAlpha = 0.55; g.beginPath(); g.roundRect(x1, y, 88, 88, 22); g.lineWidth = 3; g.lineCap = "round"; g.setLineDash([0.1, 8]); g.strokeStyle = C.ink; g.stroke(); g.setLineDash([]); g.globalAlpha = 1; line(g, [[x0, 352], [x1 + 88, 352]], 3, "rgba(20,18,17,.35)");
    [0.12, 0.24].forEach((d, i) => { const kk = Math.max(0, k - d * (c < 0.31 ? 1 : 0)); if (c < 0.36 && k > 0.05) { g.globalAlpha = 0.16 - i * 0.07; rr(g, lerp(x0, x1, kk), y, 88, 88, 22, C.ink); g.globalAlpha = 1; } });
    rr(g, x, y, 88, 88, 22, C.ink); rr(g, x + 20, y + 26, 48, 10, 5, C.paper); rr(g, x + 20, y + 46, 30, 10, 5, C.mute);
    if (hit > 0 && hit < 1) { g.globalAlpha = 1 - hit; g.beginPath(); g.arc(lerp(x0, x1, stop) + 44, y + 44, 30 + hit * 74, 0, 7); g.lineWidth = 5; g.strokeStyle = C.paper; g.stroke(); g.globalAlpha = 1; } const fk = ramp(c, 0.24, 0.31) * (1 - ramp(c, 0.5, 0.6)); if (fk > 0) { g.globalAlpha = fk; finger(g, lerp(x0, x1, stop) + 44, y + 44, 21 + 8 * (1 - fk)); g.globalAlpha = 1; }
  },
};
export function finger(g, x, y, r = 20) { dot(g, x, y, r + 4, C.paper); dot(g, x, y, r, C.blue); }

/* Kleine Motive für die Karte aller Karten */
const MOTIFS = [
  (g) => { [0, 1, 2, 3].forEach((i) => rr(g, 70 + i * 24, 330 - i * 52, 200, 86, 20, [C.ink, C.mute, "#D8D3C7", C.paper][i])); },
  (g) => { [0, 1, 2, 3, 4].forEach((i) => rr(g, 48 + i * 62, 380 - [70, 116, 150, 190, 222][i], 46, [70, 116, 150, 190, 222][i], 12, i === 4 ? C.paper : C.ink)); },
  (g) => { [128, 92, 56, 22].forEach((r, i) => dot(g, 196, 268, r, [C.ink, C.mute, C.paper, C.ink][i])); },
  (g) => { for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) rr(g, 62 + x * 92, 146 + y * 92, 78, 78, 20, x === 2 && y === 0 ? C.paper : x + y === 2 ? C.mute : C.ink); },
  (g) => { rr(g, 40, 160, 312, 214, 26, C.ink); [0, 1, 2, 3].forEach((i) => rr(g, 66, 190 + i * 42, [240, 190, 220, 120][i], 20, 10, i === 1 ? C.paper : "#5C5852")); },
  (g) => { line(g, [[52, 360], [130, 220], [200, 300], [336, 150]], 22, C.paper); dot(g, 336, 150, 28, C.ink); dot(g, 52, 360, 18, C.ink); },
  (g) => { rr(g, 40, 170, 150, 196, 26, C.paper); rr(g, 204, 170, 150, 196, 26, C.ink); dot(g, 115, 268, 34, C.ink); dot(g, 279, 268, 34, C.paper); },
  (g) => { [0, 1, 2, 3, 4, 5].forEach((i) => rr(g, 46 + (i % 2) * 116, 146 + i * 42, 184, 30, 15, i % 2 ? C.ink : C.paper)); },
  (g) => { rr(g, 116, 140, 160, 250, 32, C.ink); rr(g, 132, 262, 128, 112, 20, C.paper); dot(g, 196, 204, 30, C.mute); },
  (g) => { line(g, [[196, 146], [196, 268], [286, 322]], 20, C.paper); g.beginPath(); g.arc(196, 268, 126, 0, 7); g.lineWidth = 20; g.strokeStyle = C.ink; g.stroke(); },
];

/* ---------- Bausteine der App ---------- */
const TOP = { window: 471, libs: 446 };
const icon = {
  home: (g, x, y, c) => line(g, [[x - 7, y + 7], [x - 7, y - 1.5], [x, y - 7.5], [x + 7, y - 1.5], [x + 7, y + 7], [x + 2.4, y + 7], [x + 2.4, y + 2], [x - 2.4, y + 2], [x - 2.4, y + 7], [x - 7, y + 7]], 1.7, c),
  find: (g, x, y, c, k = 1, w = 1.8) => { g.beginPath(); g.arc(x - 1.2 * k, y - 1.2 * k, 5.6 * k, 0, 7); g.lineWidth = w * k; g.strokeStyle = c; g.stroke(); line(g, [[x + 3 * k, y + 3 * k], [x + 7 * k, y + 7 * k]], w * k, c); },
  mark: (g, x, y, c, k = 1) => line(g, [[x - 5 * k, y - 7 * k], [x + 5 * k, y - 7 * k], [x + 5 * k, y + 7 * k], [x, y + 3 * k], [x - 5 * k, y + 7 * k], [x - 5 * k, y - 7 * k]], 1.7 * k, c),
  go: (g, x, y, c, k = 1) => { line(g, [[x - 5.5 * k, y], [x + 5.5 * k, y]], 1.7 * k, c); line(g, [[x + 1.2 * k, y - 4.4 * k], [x + 5.6 * k, y], [x + 1.2 * k, y + 4.4 * k]], 1.7 * k, c); },
};
export const icons = icon;
export function status(g, c) { text(g, "9:41", 63, 32, 15.5, 600, c, { align: "center" }); rr(g, 141, 12, 109, 32, 16, "#000"); [4, 6.5, 9, 11.5].forEach((h, i) => rr(g, 301 + i * 4.4, 33 - h, 3, h, 1, c)); g.globalAlpha *= 0.55; g.beginPath(); g.roundRect(335, 22, 20, 11, 3.4); g.lineWidth = 1.1; g.strokeStyle = c; g.stroke(); g.globalAlpha /= 0.55; rr(g, 337, 24, 15, 7, 2, c); }
export function tabbar(g, tx, sel, level = 14) {
  g.save(); g.shadowColor = "rgba(20,18,17,.13)"; g.shadowBlur = 0; rr(g, 19, 778, 354, 56, 28, "#EFE9DD"); g.restore(); rr(g, 19, 777, 354, 55, 28, "#FBF8F2"); rr(g, 22 + sel * 87, 780.5, 87, 48, 24, "#E8E3D9");
  tx.tabs.forEach((n, i) => { const x = 65 + i * 87, y = 798; [() => icon.home(g, x, y, C.ink), () => icon.find(g, x, y, C.ink), () => icon.mark(g, x, y, C.ink), () => { g.beginPath(); g.arc(x, y, 10, 0, 7); g.lineWidth = 1.6; g.strokeStyle = C.ink; g.stroke(); text(g, String(level), x, y + 4, 11, 700, C.ink, { align: "center" }); }][i](); text(g, n, x, 820.5, 9.6, 600, C.ink, { align: "center" }); });
}
export function header(g, card, c, hide = 0) {
  let x = 19; if (card.find) { if (!hide) icon.find(g, 27, 74, c); x = 41.5; } g.font = font(14.5, 600); const w = g.measureText(card.topic).width, a = g.globalAlpha; if (!hide) text(g, card.topic, x, 79.5, 14.5, 600, c); g.globalAlpha = a * 0.86 * (1 - hide); text(g, card.type, x + w + 9, 79.5, 14, 400, c); g.globalAlpha = a; dot(g, 365, 75, 9, c); dot(g, 365, 75, 7.2, C.blue);
}
export function panel(g, card, top, tx, { a = 1, use = 1, only } = {}) {
  g.globalAlpha = a; let y = top + 56; if (!only) { card.title.forEach((l, i) => text(g, l, 19, y + i * 42, titleSize(g, card.title), 700, C.ink, { track: -0.035 })); y += 42 + 33; const n = para(g, card.idea, 19, y, 15.5, 400, C.soft, 356, 21.3); y += n * 21.3 + 10.5; }
  if (use > 0 && !only) { g.globalAlpha = a * use; para(g, card.use, 19, y, 15.5, 600, C.ink, 356, 21.3); } g.globalAlpha = 1; return y;
}
const sizes = new Map();
function titleSize(g, lines) { const key = lines.join(); if (sizes.has(key)) return sizes.get(key); g.font = font(41.5, 700); const w = Math.max(...lines.map((l) => g.measureText(l).width - l.length * 1.45)), s = Math.min(41.5, (41.5 * 354) / w); sizes.set(key, s); return s; }
export function buttons(g, tx) { rr(g, 19, 717, 172, 44, 14, C.blue); g.font = font(14.8, 600); let w = g.measureText(tx.more).width; text(g, tx.more, 105 - (w + 20) / 2, 744.5, 14.8, 600, C.ink); icon.go(g, 105 + (w + 20) / 2 - 6, 739, C.ink); g.beginPath(); g.roundRect(200.5, 717.5, 171, 43, 14); g.lineWidth = 1; g.strokeStyle = "#D6D0C3"; g.stroke(); w = g.measureText(tx.save).width; icon.mark(g, 286 - (w + 22) / 2 + 5, 739, C.ink, 0.92); text(g, tx.save, 286 - (w + 22) / 2 + 22, 744.5, 14.8, 600, C.ink); }
export const COLORS = { motion: C.wine, curve: C.wine2, grab: C.wine3, window: C.olive, notes: C.khaki, libs: C.green, where: C.gold, today: C.pink };
export const panelTop = (name) => TOP[name] ?? 467;
export const TAB = { libs: 1, where: 1 };

// Ein ganzer Screen in seinen eigenen Maßen, Ursprung oben links
export function screen(g, name, tx, o = {}) {
  const card = tx.cards[name], bg = o.bg || COLORS[name], c = on(bg), top = o.top ?? panelTop(name);
  g.fillStyle = bg; g.fillRect(0, 0, SW, top + 1); if (!o.empty) scene(g, name, tx, o); status(g, c); header(g, card, c, o.hide);
  g.fillStyle = C.paper; g.fillRect(0, top, SW, SH - top); panel(g, card, top, tx, o); buttons(g, tx); tabbar(g, tx, TAB[name] || 0);
}
export function scene(g, name, tx, o = {}) { g.save(); g.beginPath(); g.rect(-4000, -4000, 9000, 4000 + (o.floor ?? panelTop(name))); g.clip(); if (name === "libs" || name === "where") S.libs(g, { m: name === "where" ? 1 : 0, ...o, tx }); else S[name](g, { ...o, tx }); g.restore(); }
export function smallScreen(g, topic, title, bg, motif) {
  const c = on(bg); g.fillStyle = bg; g.fillRect(0, 0, SW, 468); MOTIFS[motif % MOTIFS.length](g); header(g, { topic, type: "" }, c); g.fillStyle = C.paper; g.fillRect(0, 467, SW, SH); title.forEach((l, i) => text(g, l, 19, 523 + i * 42, titleSize(g, title), 700, C.ink, { track: -0.035 }));
  [330, 344, 210].forEach((w, i) => rr(g, 19, 590 + i * 22, w, 8, 4, "#D9D3C6")); [320, 236].forEach((w, i) => rr(g, 19, 668 + i * 22, w, 9, 4, "#8B867C")); rr(g, 19, 717, 172, 44, 14, C.blue); g.beginPath(); g.roundRect(200.5, 717.5, 171, 43, 14); g.lineWidth = 1.2; g.strokeStyle = "#D6D0C3"; g.stroke();
}
export const BARS = [[361, C.green], [258, C.pink], [313, C.khaki], [290, C.olive]];
export function profile(g, tx, { level = 14, name = "Mara", bars = [1, 1, 1, 1], n = [38, 21], a = 1, big = 1 } = {}) {
  g.fillStyle = C.paper; g.fillRect(0, 0, SW, SH); status(g, C.ink); g.globalAlpha = a; dot(g, 59, 110, 39, C.ink); text(g, name[0], 59, 122, 34, 600, C.paper, { align: "center" });
  [[level, 148.5], [n[0], 245], [n[1], 341.5]].forEach(([v, x], i) => { const k = i ? 1 : big; text(g, String(v), x, 110 , 31 * k, 700, C.ink, { align: "center", track: -0.03 }); text(g, tx.stats[i], x, 133, 13.4, 400, C.ink, { align: "center" }); });
  text(g, name, 19, 199, 36, 700, C.ink, { track: -0.035 });
  BARS.forEach(([w, c], i) => { if (!bars[i]) return; rr(g, 0, 221 + i * 64, w * bars[i], 57, [0, 14, 14, 0], c); text(g, tx.topics[i], 19, 256 + i * 64, 18.3, 600, on(c), { track: -0.015 }); });
  para(g, tx.grow, 19, 503, 15.5, 400, C.soft, 345, 20.6); tx.rows.forEach((r, i) => { g.fillStyle = "#DAD4C7"; g.fillRect(19, 622 + i * 46.3, 354, 1); text(g, r, 19, 651 + i * 46.3, 15.3, 600, C.ink); icon.go(g, 364, 645.5 + i * 46.3, C.ink, 0.95); }); tabbar(g, tx, 3, level); g.globalAlpha = 1;
}
