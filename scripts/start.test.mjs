import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import test from "node:test";
import { timeline } from "../web/time.js";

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

test("official store badges in the page language, hero and end", () => {
  for (const [lang, path] of Object.entries(PAGES)) {
    const html = read(path);
    assert.equal(html.split(`app-store-badge-${lang}.svg`).length - 1, 2, path);
    assert.equal(html.split(`google-play-badge-${lang}.png`).length - 1, 2, path);
    assert.equal(html.split("https://apps.apple.com/app/sapaude/id6825464359\"><img").length - 1, 2, path);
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

test("legal information stays on the page", () => {
  const must = {
    de: ["impressum/", "privacy/", "daten-loeschen/", "nutzungsbedingungen/", "mailto:support@sapaude.app", "setzt keine Cookies", "keine Tracker von Dritten", "mit KI erstellt oder unterstützt", "Marken von Apple Inc.", "Google Play ist eine Marke von Google LLC"],
    en: ["../impressum/", "privacy/", "delete-data/", "terms/", "mailto:support@sapaude.app", "sets no cookies", "no third-party trackers", "generated or assisted by AI", "trademarks of Apple Inc.", "Google Play is a trademark of Google LLC"],
  };
  for (const [lang, path] of Object.entries(PAGES)) { const footer = read(path).split("<footer")[1]; for (const part of must[lang]) assert.ok(footer.includes(part), `${path} ${part}`); }
});

test("price, trial and cancellation name both stores", () => {
  for (const [lang, path] of Object.entries(PAGES)) {
    const html = read(path);
    for (const q of { de: ["Was kostet Sapaude Premium?", "Wie kündige ich?"], en: ["What does Sapaude Premium cost?", "How do I cancel?"] }[lang]) {
      const answer = html.split(`<h3>${q}</h3>`)[1].split("</details>")[0];
      assert.match(answer, /Apple|iPhone/, q); assert.match(answer, /Google Play/, q);
    }
  }
});

test("one stage from top to footer, every jump mark exists", () => {
  for (const path of Object.values(PAGES)) {
    const html = read(path), stage = html.split('<div class="stage">')[1].split("</body>")[0];
    assert.equal(html.split('class="stage"').length - 1, 1, path);
    for (const part of ["<main>", "</main>", "<footer", 'id="karten"', 'id="suche"', 'id="faq"']) assert.ok(stage.includes(part), `${path} ${part}`);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(id in timeline().goto, `${path} #${id}`);
  }
  for (const faq of [0, 1.5]) { const T = timeline(faq, 0.4); let at = 0; for (const [k, v] of Object.entries(T)) if (Array.isArray(v)) { assert.equal(v[0], at, k); at = v[1]; } assert.equal(at, T.end); for (const [k, v] of Object.entries(T.goto)) assert.ok(v >= 0 && v <= T.end, k); }
});

test("both languages share one structure, no gradients, no external files", () => {
  const shape = (html) => [...html.matchAll(/<(section|h1|h2|details|li)[^>]*?(?:data-cap="([^"]+)")?/g)].map((m) => m[1]).join();
  assert.equal(shape(read(PAGES.de)), shape(read(PAGES.en)));
  assert.doesNotMatch(read("docs/start.css"), /gradient|https?:\/\//);
});
