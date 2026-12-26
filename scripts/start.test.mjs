import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import test from "node:test";
import { GOTO, INNER, SCENES, filmPlan, nearest, share } from "../web/time.js";

const root = join(import.meta.dirname, "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const PAGES = { de: "docs/index.html", en: "docs/en/index.html" };
const visible = (html) => html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]*\b(?:alt|aria-label|content)="([^"]*)"[^>]*>/g, " $1 ").replace(/<[^>]+>/g, " ");

test("no price words and no long dashes in public copy", () => {
  for (const path of [...Object.values(PAGES), "web/cards.js"]) {
    assert.doesNotMatch(visible(read(path)), /\b(free|gratis|kostenlos)/i, path);
    assert.doesNotMatch(visible(read(path)), /[\u2013\u2014]/, path);
  }
});

test("official store badges in the page language: hero, end and touch menu", () => {
  for (const [lang, path] of Object.entries(PAGES)) {
    const html = read(path);
    assert.equal(html.split(`app-store-badge-${lang}.svg`).length - 1, 3, path);
    assert.equal(html.split(`google-play-badge-${lang}.png`).length - 1, 3, path);
    assert.equal(html.split("https://apps.apple.com/app/sapaude/id6825464359\"><img").length - 1, 3, path);
  }
});

test("local files and in-page anchors exist", () => {
  for (const path of Object.values(PAGES)) {
    const html = read(path).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "");
    const refs = [...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]).concat([...html.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]));
    for (const ref of new Set(refs)) {
      if (/^(https:|mailto:)/.test(ref)) continue;
      if (ref.startsWith("#")) { assert.ok(html.includes(`id="${ref.slice(1)}"`), `${path} ${ref}`); continue; }
      assert.ok(existsSync(join(root, normalize(join(dirname(path), ref)))), `${path} -> ${ref}`);
    }
  }
});

test("the page sells the feed, not the old course or a news ticker", () => {
  for (const path of Object.values(PAGES)) assert.doesNotMatch(visible(read(path)), /Quiz|Kurze Lektionen|short lessons|Niklas|Basics|Tägliches? |tägliche|daily|KI-News|AI news|guided path|geführter Pfad|briefing passend|7 von 10/i, path);
});

test("the price question and Sapaude for Teams stay off the homepage", () => {
  for (const path of Object.values(PAGES)) assert.doesNotMatch(read(path), /Was kostet Sapaude|What does Sapaude Premium cost|for Teams|EU AI Act/, path);
});

test("no public page of our own calls anything free, gratis or kostenlos, the trial terms stay", () => {
  const pages = ["impressum/index.html", "nutzungsbedingungen/index.html", "en/terms/index.html", "privacy/index.html", "en/privacy/index.html", "presse/index.html", "en/press/index.html", "presse/faktenblatt.md", "en/press/fact-sheet.md", "presse/pressemitteilung-de.md", "presse/pressemitteilung-de.txt", "en/press/press-release-en.md", "en/press/press-release-en.txt", "support/index.html", "en/support/index.html", "ueber/index.html", "en/about/index.html", "duolingo-fuer-ki/index.html", "en/duolingo-for-ai/index.html", "ki-lernen-app/index.html", "llms.txt"];
  for (const page of pages) assert.doesNotMatch(read(`docs/${page}`), /kostenlos|kostenfrei|gratis|\bfree\b/i, page);
  for (const page of ["impressum/index.html", "nutzungsbedingungen/index.html", "privacy/index.html"]) assert.match(read(`docs/${page}`), /Testphase von einer Woche, in der nichts berechnet wird/, page);
  for (const page of ["impressum/index.html", "en/terms/index.html", "en/privacy/index.html"]) assert.match(read(`docs/${page}`), /one-week trial with no charge/, page);
});

test("legal information stays on the page", () => {
  const must = {
    de: ["impressum/", "privacy/", "daten-loeschen/", "nutzungsbedingungen/", "mailto:support@sapaude.app", "setzt keine Cookies", "keine Tracker von Dritten", "mit KI erstellt oder unterstützt", "Marken von Apple Inc.", "Google Play ist eine Marke von Google LLC"],
    en: ["../impressum/", "privacy/", "delete-data/", "terms/", "mailto:support@sapaude.app", "sets no cookies", "no third-party trackers", "generated or assisted by AI", "trademarks of Apple Inc.", "Google Play is a trademark of Google LLC"],
  };
  for (const [lang, path] of Object.entries(PAGES)) { const footer = read(path).split("<footer")[1]; for (const part of must[lang]) assert.ok(footer.includes(part), `${path} ${part}`); }
});

test("cancellation names both stores", () => {
  for (const [lang, path] of Object.entries(PAGES)) {
    const html = read(path);
    for (const q of { de: ["Wie kündige ich?"], en: ["How do I cancel?"] }[lang]) {
      const answer = html.split(`<h3>${q}</h3>`)[1].split("</details>")[0];
      assert.match(answer, /Apple|iPhone/, q); assert.match(answer, /Google Play/, q);
    }
  }
});

test("one stage from top to footer, every scene and jump mark exists", () => {
  for (const path of Object.values(PAGES)) {
    const html = read(path), stage = html.split('<div class="stage">')[1].split("</body>")[0];
    assert.equal(html.split('class="stage"').length - 1, 1, path);
    for (const name of SCENES) assert.equal(stage.split(`data-cap="${name}"`).length - 1, 1, `${path} ${name}`);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(GOTO[id] in SCENES, `${path} #${id}`);
    assert.match(html, /<button class="next" type="button"><span>(Weiter|Next)<\/span>/, path);
  }
});

test("scroll film: every scene rests complete, shorter than before, a stop in between finds a whole scene", () => {
  const plan = filmPlan(); assert.ok(plan.end + 1 < 16, String(plan.end)); assert.equal(plan.rest.length, SCENES.length);
  plan.rest.forEach(([a, b], i) => { assert.ok(b > a, SCENES[i]); if (i) assert.equal(plan.x(a + 1e-9), i); assert.equal(plan.x((a + b) / 2), i); if (i && i < SCENES.length - 1) assert.ok(b - a >= 0.5, SCENES[i]); });
  let last = 0; for (let s = 0; s <= plan.end; s += 0.01) { const x = plan.x(s); assert.ok(x >= last - 1e-9); last = x; const n = nearest(x); assert.ok(Number.isInteger(n) && n >= 0 && n < SCENES.length && Math.abs(n - x) <= 1); }
  for (const name of Object.keys(INNER)) assert.equal(share(SCENES.indexOf(name)), 0.5);
});

test("the page picks its version from input, width and height", () => {
  const code = read(PAGES.de).match(/<script>(window\.sapaudeMode[\s\S]*?)<\/script>/)[1]; assert.ok(read(PAGES.en).includes(code));
  const pick = (w, h, { coarse = false, reduce = false, mac = false, touch = 0 } = {}) => { const window = {}; new Function("window", "matchMedia", "navigator", "innerWidth", "innerHeight", "document", code.replace("(sapaudeMode()", "(window.sapaudeMode()"))(window, (q) => ({ matches: q.includes("coarse") ? coarse : reduce }), { platform: mac ? "MacIntel" : "Win32", maxTouchPoints: touch }, w, h, { documentElement: { classList: { add() {} } } }); return window.sapaudeMode(); };
  assert.equal(pick(1440, 860), "film"); assert.equal(pick(1440, 860, { mac: true }), "film"); assert.equal(pick(1440, 860, { touch: 10 }), "film", "Windows laptop with touch screen");
  assert.equal(pick(393, 660, { coarse: true, touch: 5 }), "pages"); assert.equal(pick(820, 1135, { coarse: true, mac: true, touch: 5 }), "pages");
  assert.equal(pick(1180, 775, { coarse: true, mac: true, touch: 5 }), "pages"); assert.equal(pick(1366, 950, { mac: true, touch: 5 }), "pages", "iPad with keyboard and trackpad");
  assert.equal(pick(800, 860), "pages"); assert.equal(pick(1440, 860, { reduce: true }), "");
});

test("both languages share one structure, no gradients, no external files", () => {
  const shape = (html) => [...html.matchAll(/<(section|h1|h2|details|li)[^>]*?(?:data-cap="([^"]+)")?/g)].map((m) => m[1]).join();
  assert.equal(shape(read(PAGES.de)), shape(read(PAGES.en)));
  assert.doesNotMatch(read("docs/start.css"), /gradient|https?:\/\//);
});

test("page changes: every page slides in as a card, the logo stays, nothing moves for people who ask for less motion", () => {
  for (const path of ["docs/start.css", "docs/styles.css"]) {
    const css = read(path).replace(/\s+/g, " ");
    assert.match(css, /@media ?\(prefers-reduced-motion: ?no-preference\) ?\{ ?@view-transition ?\{ ?navigation: ?auto/, path);
    assert.equal(css.split("@view-transition").length - 1, 1, path);
    assert.equal(css.split("view-transition-name:").length - 1, 1, path);
  }
  for (const path of Object.values(PAGES)) assert.match(read(path), /pagereveal/, path);
});

test("hover needs a real mouse, touch gets a pressed state, no web storage", () => {
  const css = read("docs/start.css"), [before, mouse] = css.split("@media(hover:hover) and (pointer:fine){");
  assert.doesNotMatch(before, /:hover/); assert.match(mouse, /\.pill:hover/);
  for (const part of [".pill:active", ".badge:active", "summary:active", ".next:active"]) assert.ok(css.includes(part), part);
  assert.doesNotMatch(read("docs/start.js"), /localStorage|sessionStorage|document\.cookie/);
});

test("depth while a scene rests: runs from -1 to 1, starts and ends level, never jumps", () => {
  const plan = filmPlan(); assert.equal(plan.deep(0), 0); assert.ok(Math.abs(plan.deep(plan.end)) < 1e-6);
  let last = 0; for (let s = 0; s <= plan.end; s += 0.005) { const d = plan.deep(s); assert.ok(Math.abs(d) <= 1 + 1e-9); assert.ok(Math.abs(d - last) < 0.09, `${s}`); last = d; }
});
