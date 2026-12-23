import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = join(import.meta.dirname, "..");

function read(path) {
  return readFileSync(join(root, path), "utf8");
}

function walk(dir, found = []) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, found);
    else found.push(path);
  }
  return found;
}

test("custom domain is sapaude.app", () => {
  assert.equal(existsSync(join(root, "CNAME")), false);
  assert.equal(read("docs/CNAME").trim(), "sapaude.app");
  assert.equal(existsSync(join(root, "docs/landing-domain.md")), false);
  const doc = read("ops/landing-domain.md");
  assert.match(doc, /185\.199\.108\.153/);
  assert.match(doc, /185\.199\.111\.153/);
  assert.match(doc, /2606:50c0:8000::153/);
  assert.match(doc, /2606:50c0:8003::153/);
  assert.match(doc, /niklasgalli-oss\.github\.io/);
  assert.match(doc, /Enforce HTTPS/);
  assert.match(doc, /HSTS/);
  assert.match(doc, /MX/);
  assert.match(doc, /apple-app-site-association/);
  assert.match(read("docs/index.html"), /rel="canonical" href="https:\/\/sapaude\.app\/"/);
  assert.match(read("docs/index.html"), /property="og:url" content="https:\/\/sapaude\.app\/"/);
  assert.match(read("docs/en/index.html"), /rel="canonical" href="https:\/\/sapaude\.app\/en\/"/);
  assert.match(read("docs/en/index.html"), /property="og:url" content="https:\/\/sapaude\.app\/en\/"/);
  assert.match(read("docs/de/index.html"), /rel="canonical" href="https:\/\/sapaude\.app\/"/);
  assert.match(read("docs/de/index.html"), /http-equiv="refresh" content="0; url=\/"/);
  assert.match(read("docs/sitemap.xml"), /<loc>https:\/\/sapaude\.app\/<\/loc>/);
  assert.match(read("docs/sitemap.xml"), /<loc>https:\/\/sapaude\.app\/en\/<\/loc>/);
  assert.doesNotMatch(read("docs/sitemap.xml"), /<loc>https:\/\/sapaude\.app\/de\//);
  for (const path of [
    "docs/index.html",
    "docs/en/index.html",
    "docs/de/index.html",
    "docs/sitemap.xml",
    "docs/robots.txt",
    "docs/privacy/index.html",
    "docs/en/privacy/index.html",
    "docs/impressum/index.html"
  ]) {
    assert.doesNotMatch(read(path), /github\.io\/(?:AILA|Sapaude)-Content/);
    assert.doesNotMatch(read(path), /sapaude\.de/);
  }
  for (const path of walk(join(root, "docs")).filter((item) => /\.(html|css|js)$/.test(item))) {
    const rel = path.slice(root.length + 1);
    assert.doesNotMatch(read(rel), /sapaude\.de/, rel);
    assert.doesNotMatch(read(rel), /http:\/\//, rel);
  }
  assert.doesNotMatch(doc, /sapaude\.de/);
  assert.doesNotMatch(read("README.md"), /sapaude\.de/);
});

test("repository path is Sapaude-Content", () => {
  const allowed = new Set(["scripts/landing.test.mjs"]);
  const hits = [];
  for (const path of walk(root)) {
    const rel = path.slice(root.length + 1);
    if (!/\.(md|mjs|js|json|yml|yaml|html|txt|xml|css)$/.test(rel)) continue;
    if (allowed.has(rel)) continue;
    if (read(rel).includes("AILA-Content")) hits.push(rel);
  }
  assert.deepEqual(hits, []);
  const readme = read("README.md");
  assert.match(readme, /niklasgalli-oss\/Sapaude-Content\/main\/pulse\.json/);
  assert.match(readme, /niklasgalli-oss\/Sapaude-Content\/main\/briefing\.json/);
  assert.match(read("ops/landing-domain.md"), /github\.io\/Sapaude-Content\/privacy\//);
  assert.match(read("schema/pulse.schema.json"), /Sapaude-Content\/main\/schema\/pulse\.schema\.json/);
  assert.match(read("schema/briefing.schema.json"), /Sapaude-Content\/main\/schema\/briefing\.schema\.json/);
  assert.match(read("scripts/validate.mjs"), /Sapaude-Content-validator\/1\.0 \(\+https:\/\/github\.com\/niklasgalli-oss\/Sapaude-Content\)/);
  assert.equal(read("docs/CNAME").trim(), "sapaude.app");
  assert.doesNotMatch(read(".github/workflows/validate-pulse.yml"), /AILA-Content/);
});

test("published feeds match the repo root", () => {
  assert.equal(
    read("docs/pulse.json") === read("pulse.json"),
    true,
    "docs/pulse.json must stay a byte copy of pulse.json"
  );
  assert.equal(
    read("docs/briefing.json") === read("briefing.json"),
    true,
    "docs/briefing.json must stay a byte copy of briefing.json"
  );
});

test("apple-app-site-association is not a file", () => {
  const paths = walk(root).map((path) => path.slice(root.length + 1));
  const hit = paths.filter((path) => path.includes("apple-app-site-association"));
  assert.deepEqual(hit, []);
});

test("App Store and Play Store URLs are one constant each", () => {
  const js = read("docs/landing.js");
  assert.match(js, /const SAPAUDE_APP_STORE_URL = "https:\/\/apps\.apple\.com\/app\/sapaude\/id6825464359";/);
  assert.equal((js.match(/const SAPAUDE_APP_STORE_URL/g) || []).length, 1);
  assert.match(js, /const SAPAUDE_PLAY_STORE_URL = "https:\/\/play\.google\.com\/store\/apps\/details\?id=app\.sapaude&hl=de";/);
  assert.equal((js.match(/const SAPAUDE_PLAY_STORE_URL/g) || []).length, 1);
  assert.match(js, /const SAPAUDE_BRIEFING_URL = "https:\/\/sapaude\.app\/briefing\.json"/);
  assert.doesNotMatch(js, /AILA_/);
});

test("English and German pages carry the landing sections", () => {
  const de = read("docs/index.html");
  const en = read("docs/en/index.html");
  for (const html of [en, de]) {
    assert.match(html, /rel="alternate" hreflang="en" href="https:\/\/sapaude\.app\/en\/"/);
    assert.match(html, /rel="alternate" hreflang="de" href="https:\/\/sapaude\.app\/"/);
    assert.match(html, /rel="alternate" hreflang="x-default" href="https:\/\/sapaude\.app\/"/);
    assert.match(html, /og:image/);
    assert.match(html, /Sapaude for Teams/);
    assert.match(html, /support@sapaude\.app/);
    assert.doesNotMatch(html, /niklas\.galli@sapaude\.app/);
    assert.doesNotMatch(html, /Niklas Galli/);
    assert.doesNotMatch(html, /Neuburger/);
    assert.doesNotMatch(html, /Karlshuld/);
    assert.match(html, /data-briefing-list/);
    assert.equal((html.match(/class="brief-item"/g) || []).length, 3);
    assert.equal((html.match(/class="level /g) || []).length, 3);
    assert.doesNotMatch(html, /fonts\.googleapis\.com/);
    assert.doesNotMatch(html, /googletagmanager|google-analytics|plausible|cdn\.jsdelivr/i);
  }
  assert.match(en, /Now on the App Store/);
  assert.match(en, /Download on the App Store/);
  assert.match(en, /Now on Google Play/);
  assert.match(en, /apple-itunes-app" content="app-id=6825464359"/);
  assert.match(en, /https:\/\/apps\.apple\.com\/app\/sapaude\/id6825464359/);
  assert.match(en, /https:\/\/play\.google\.com\/store\/apps\/details\?id=app\.sapaude&amp;hl=de|https:\/\/play\.google\.com\/store\/apps\/details\?id=app\.sapaude&hl=de/);
  assert.match(en, /Learn AI/);
  assert.match(en, /Android is now available on Google Play/);
  assert.doesNotMatch(en, /Coming soon to Google Play|Android is not available/);
  assert.match(de, /Jetzt im App Store/);
  assert.match(de, /Laden im App Store/);
  assert.match(de, /Jetzt bei Google Play/);
  assert.match(de, /apple-itunes-app" content="app-id=6825464359"/);
  assert.match(de, /https:\/\/apps\.apple\.com\/app\/sapaude\/id6825464359/);
  assert.match(de, /https:\/\/play\.google\.com\/store\/apps\/details\?id=app\.sapaude&amp;hl=de|https:\/\/play\.google\.com\/store\/apps\/details\?id=app\.sapaude&hl=de/);
  assert.match(de, /Android ist jetzt bei Google Play verfügbar/);
  assert.doesNotMatch(de, /Demnächst bei Google Play|Android ist nicht verfügbar/);
  assert.match(de, /KI lernen/);
  assert.match(en, /<html lang="en">/);
  assert.match(de, /<html lang="de">/);
  assert.match(en, /href="\.\.\/" hreflang="de"/);
  assert.match(de, /href="en\/" hreflang="en"/);
  assert.match(en, /href="\.\.\/impressum\/"/);
  assert.match(en, /href="privacy\/"/);
  assert.match(en, /href="terms\/"/);
  assert.doesNotMatch(en, /privacy\/en\//);
  assert.match(de, /href="impressum\/"/);
  assert.match(de, /href="privacy\/"/);
  assert.match(de, /href="nutzungsbedingungen\/"/);
});

test("landing assets stay self-hosted and flat-colored", () => {
  const css = read("docs/landing.css");
  assert.match(css, /fraunces-latin-600\.woff2/);
  assert.match(css, /source-sans-3-latin-400\.woff2/);
  const cssNoMask = css.replace(/-webkit-mask-image:[^;]*;|mask-image:[^;]*;/g, "");
  assert.doesNotMatch(cssNoMask, /linear-gradient|radial-gradient|fonts\.googleapis/i);
  assert.match(css, /mask-image:/);
  assert.doesNotMatch(css, /fraunces-latin-400|fraunces-latin-700|source-sans-3-latin-700/);
  assert.equal(existsSync(join(root, "docs/assets/fraunces-latin-600.woff2")), true);
  assert.equal(existsSync(join(root, "docs/assets/sapaude-head-full.webp")), true);
  for (const pose of ["idle", "blink", "think", "cheer", "present"]) {
    assert.equal(existsSync(join(root, `docs/assets/sapaude-book/${pose}.webp`)), false);
  }
  assert.match(css, /@keyframes sapaude-bob/);
  assert.match(css, /@keyframes sapaude-blink/);
  const en = read("docs/en/index.html");
  const de = read("docs/index.html");
  assert.doesNotMatch(en, /sapaude-book/);
  assert.doesNotMatch(de, /sapaude-book/);
  assert.doesNotMatch(en, /sapaude-head-full/);
  assert.doesNotMatch(de, /sapaude-head-full/);
  assert.equal(existsSync(join(root, "docs/assets/source-sans-3-latin-400.woff2")), true);
  assert.equal(existsSync(join(root, "docs/assets/OFL.txt")), true);
  for (const locale of ["de", "en"]) {
    for (const name of ["activity", "basics", "briefing", "home"]) {
      for (const width of ["390", "780"]) {
        for (const ext of ["webp", "avif"]) {
          assert.equal(existsSync(join(root, `docs/assets/screens/${locale}/${name}-${width}.${ext}`)), true);
        }
      }
    }
  }
  assert.equal(existsSync(join(root, "docs/assets/app-store-badge-en.svg")), true);
  assert.equal(existsSync(join(root, "docs/assets/app-store-badge-de.svg")), true);
  assert.equal(existsSync(join(root, "docs/og.png")), true);
  assert.equal(existsSync(join(root, "docs/og-de.png")), true);
  assert.equal(existsSync(join(root, "docs/favicon.svg")), true);
  assert.equal(existsSync(join(root, "docs/favicon.ico")), true);
  assert.equal(existsSync(join(root, "docs/site.webmanifest")), true);
  assert.match(read("docs/index.html"), /rel="manifest" href="site\.webmanifest"/);
  assert.equal(existsSync(join(root, "docs/robots.txt")), true);
  assert.equal(existsSync(join(root, "docs/sitemap.xml")), true);
  const robots = read("docs/robots.txt");
  const sitemap = read("docs/sitemap.xml");
  assert.match(robots, /sitemap\.xml/);
  assert.match(sitemap, /https:\/\/sapaude\.app\/en\//);
  assert.match(sitemap, /https:\/\/sapaude\.app\/privacy\//);
  assert.match(sitemap, /https:\/\/sapaude\.app\/en\/privacy\//);
  assert.match(sitemap, /https:\/\/sapaude\.app\/impressum\//);
  assert.match(sitemap, /https:\/\/sapaude\.app\/nutzungsbedingungen\//);
  assert.match(sitemap, /https:\/\/sapaude\.app\/en\/terms\//);
  assert.doesNotMatch(sitemap, /https:\/\/sapaude\.app\/de\//);
  assert.doesNotMatch(sitemap, /https:\/\/sapaude\.app\/privacy\/en\//);
  assert.doesNotMatch(sitemap, /https:\/\/sapaude\.app\/terms\//);
});

test("name and address stay on the imprint only", () => {
  const publicPages = [
    "docs/index.html",
    "docs/en/index.html",
    "docs/privacy/index.html",
    "docs/en/privacy/index.html",
    "docs/en/terms/index.html",
    "docs/nutzungsbedingungen/index.html",
    "docs/support/index.html",
    "docs/en/support/index.html",
    "docs/daten-loeschen/index.html",
    "docs/en/delete-data/index.html"
  ];
  for (const path of publicPages) {
    const html = read(path);
    assert.doesNotMatch(html, /Niklas Galli/, path);
    assert.doesNotMatch(html, /Neuburger/, path);
    assert.doesNotMatch(html, /Karlshuld/, path);
    assert.doesNotMatch(html, /niklas\.galli@/, path);
    assert.match(html, /support@sapaude\.app/, path);
  }
  const imprint = read("docs/impressum/index.html");
  assert.match(imprint, /Niklas Galli/);
  assert.equal((imprint.match(/Niklas Galli/g) || []).length, 3);
  assert.match(imprint, /wie oben/);
  assert.match(imprint, /id="legal-notice"/);
  const enImprint = read("docs/en/impressum/index.html");
  assert.match(enImprint, /http-equiv="refresh" content="0; url=\/impressum\/#legal-notice"/);
  assert.doesNotMatch(enImprint, /Niklas Galli/);
  const dePrivacy = read("docs/privacy/index.html");
  const enPrivacy = read("docs/en/privacy/index.html");
  for (const html of [dePrivacy, enPrivacy]) {
    assert.match(html, /https:\/\/sapaude\.app\/pulse\.json/);
    assert.match(html, /https:\/\/sapaude\.app\/briefing\.json/);
    assert.doesNotMatch(html, /AILA-Content|niklasgalli|raw\.githubusercontent/);
  }
  assert.match(imprint, /Neuburger Straße 73a/);
  assert.match(imprint, /86668 Karlshuld/);
  assert.match(imprint, /support@sapaude\.app/);
  assert.match(imprint, /innerhalb von 48 Stunden/);
  assert.match(imprint, /within 48 hours/);
  assert.match(imprint, /39,99 €/);
  assert.match(imprint, /7,99 €/);
  assert.match(imprint, /39\.99 €/);
  assert.match(imprint, /7\.99 €/);
  assert.doesNotMatch(imprint, /soweit Apple sie anbietet|where Apple offers it/);
  assert.doesNotMatch(imprint, /niklas\.galli@/);
  assert.doesNotMatch(imprint, /tel:/i);
  assert.doesNotMatch(imprint, /\+49/);
  assert.doesNotMatch(dePrivacy, /kein Quiz/i);
  assert.doesNotMatch(enPrivacy, /no quiz/i);
  assert.match(dePrivacy, /RevenueCat/);
  assert.match(enPrivacy, /RevenueCat/);
  assert.match(dePrivacy, /IONOS SE, Elgendorfer Str\. 57, 56410 Montabaur/);
  assert.match(enPrivacy, /IONOS SE, Elgendorfer Str\. 57, 56410 Montabaur/);
  assert.match(dePrivacy, /Art\. 28 DSGVO/);
  assert.match(enPrivacy, /Article 28 GDPR/);
  assert.doesNotMatch(dePrivacy, /soweit Apple sie anbietet|soweit der Store sie anbietet/);
  assert.doesNotMatch(enPrivacy, /where Apple offers it|where the store offers it/);
  assert.match(dePrivacy, /Kein Tracking/);
  assert.match(enPrivacy, /No tracking/);
  const deTerms = read("docs/nutzungsbedingungen/index.html");
  const enTerms = read("docs/en/terms/index.html");
  assert.match(deTerms, /Produkthaftungsgesetz/);
  assert.match(deTerms, /wesentlichen Vertragspflicht/);
  assert.match(enTerms, /Product Liability Act/);
  assert.match(enTerms, /essential contractual duty/);
  assert.match(deTerms, /stdeula/);
  assert.match(enTerms, /stdeula/);
  assert.match(deTerms, /39,99 €/);
  assert.match(deTerms, /7,99 €/);
  assert.match(enTerms, /39\.99 €/);
  assert.match(enTerms, /7\.99 €/);
  assert.doesNotMatch(deTerms, /soweit Apple sie anbietet/);
  assert.doesNotMatch(enTerms, /where Apple offers it/);
  for (const html of [
    read("docs/index.html"),
    read("docs/en/index.html"),
    read("docs/impressum/index.html"),
    read("docs/support/index.html"),
    read("docs/en/support/index.html"),
    read("docs/daten-loeschen/index.html"),
    read("docs/en/delete-data/index.html"),
    dePrivacy,
    enPrivacy,
    deTerms,
    enTerms
  ]) {
    assert.match(html, /KI erstellt oder unterstützt|generated or assisted by AI/);
  }
});

test("story row, path, briefing fallback, and teams copy stay in sync", () => {
  const de = read("docs/index.html");
  const en = read("docs/en/index.html");
  const css = read("docs/landing.css");
  const js = read("docs/landing.js");
  const order = ["home", "briefing", "onboarding", "activity"];

  for (const html of [en, de]) {
    const screens = html.slice(html.indexOf('id="screens"'), html.indexOf('id="learn"'));
    assert.deepEqual([...screens.matchAll(/data-story="([^"]+)"/g)].map((m) => m[1]), order);
    assert.equal((screens.match(/<figure/g) || []).length, 4);
    assert.doesNotMatch(screens, /<figcaption|phone-caption/);
    assert.doesNotMatch(screens, /reader-|is-crop|--mask/);
    assert.match(screens, /\/activity-/);
    assert.match(screens, /\/basics-/);
    assert.match(screens, /\/briefing-/);
    assert.match(screens, /\/home-/);
    assert.match(screens, /type="image\/avif"/);
    assert.doesNotMatch(html, /Vector Databases/);
    assert.doesNotMatch(html, /kein Quiz|no quiz/i);
    assert.doesNotMatch(html, /Vier Fragen|Four questions/);
    assert.match(html, /class="prose"/);
    assert.match(html, /class="soon-badge"/);
    assert.match(html, /mailto:support@sapaude\.app\?subject=/);
    assert.match(html, /Basics/);
    assert.match(html, /Core/);
    assert.match(html, /Depth/);
    assert.match(html, /7/);
    const withoutBriefing = html.replace(/<section\b[^>]*\bid="briefing"[\s\S]*?<\/section>/, "");
    assert.doesNotMatch(withoutBriefing, /€|\$\s?\d/);
  }

  assert.match(de, /So lernst du mit Sapaude/);
  assert.match(en, /How you learn with Sapaude/);
  assert.match(de, /Drei Level\. Du startest dort, wo du stehst\./);
  assert.match(en, /Three levels\. You start where you stand\./);
  assert.doesNotMatch(de, /Ein Bild des Pfads|merkt es im Raum/);
  assert.doesNotMatch(en, /A picture of the path|too late to notice/);
  assert.match(de, /Das Modell kann nur eine bestimmte Menge Text auf einmal im Blick behalten\. Bei langen Chats vergisst es den Anfang\./);
  assert.match(en, /A model can only hold a certain amount of text in view at once\. In a long chat, it forgets the beginning\./);
  assert.match(de, /ab 5 Min\./);
  assert.match(de, /Ohne Fachjargon/);
  assert.match(de, /Mehrmals täglich/);
  const body = (html) => html.slice(html.search(/<body\b/i));
  assert.doesNotMatch(body(de), /Jeden Morgen|7-Tage-Plan|5 Minuten am Tag/);
  assert.match(en, /from 5 min/);
  assert.match(en, /Without jargon/);
  assert.match(en, /Fresh several times/);
  assert.doesNotMatch(body(en), /Every morning|7-day plan|5 minutes a day/);
  assert.match(de, /Neue Wörter werden beim ersten Mal in normaler Sprache erklärt\./);
  assert.match(en, /New words are explained in plain language the first time they appear\./);
  assert.match(de, /ausreichende KI-Kompetenz ihrer Mitarbeitenden/);
  assert.match(en, /sufficient level of AI literacy/);
  const stakes = (html) => {
    const start = html.indexOf('id="stakes"');
    const end = html.indexOf('id="faq"', start);
    return html.slice(start, end === -1 ? html.length : end);
  };
  assert.doesNotMatch(stakes(de), /Duolingo/);
  assert.doesNotMatch(stakes(en), /Duolingo/);
  assert.doesNotMatch(de, /müssen Unternehmen, die KI einsetzen, ihre Mitarbeitenden schulen/);
  assert.doesNotMatch(en, /have to train their staff/);
  assert.match(de, /Das Monatsabo hat keine Probezeit/);
  assert.match(en, /The monthly plan has no trial/);
  assert.match(de, /Auf die Warteliste/);
  assert.match(en, /Join the waitlist/);
  assert.match(de, /Häufige Fragen\./);
  assert.match(en, /Common questions\./);
  assert.match(de, /Die Preise siehst du in der App/);
  assert.match(en, /You see the prices in the app/);
  assert.match(de, /Abonnements/);
  assert.match(de, /store-play" href="https:\/\/play\.google\.com\/store\/apps\/details\?id=app\.sapaude&amp;hl=de"/);
  assert.match(en, /store-play" href="https:\/\/play\.google\.com\/store\/apps\/details\?id=app\.sapaude&amp;hl=de"/);
  assert.match(en, /Subscriptions/);
  assert.match(de, /Deutsch und Englisch/);
  assert.match(en, /German and English/);
  // Category labels on the homepage briefing cards change with the feed.
  // Only require that three fallback cards with a meta label are present.
  assert.equal((de.match(/<p class="item-meta">/g) || []).length, 3);
  assert.match(de, /Alltags-Tool|Gerät|Im Hintergrund|KI-Agenten|Labor|Werkzeug/);
  assert.doesNotMatch(de, /open weights|benchmarks/i);
  assert.doesNotMatch(en, /open weights|benchmarks/i);

  assert.match(css, /\.prose\s*\{[^}]*text-align:\s*left/);
  assert.match(read("docs/styles.css"), /text-align:\s*left/);
  assert.doesNotMatch(css, /text-align:\s*justify/);
  assert.doesNotMatch(read("docs/styles.css"), /text-align:\s*justify/);
  assert.match(css, /hyphens:\s*auto/);
  assert.match(css, /\.compare-card ul\s*\{[^}]*list-style:\s*none/);
  assert.match(css, /\.phone-stage\.story-row[\s\S]*repeat\(4,/);
  assert.doesNotMatch(css, /\.phone-screen\.is-crop/);
  assert.doesNotMatch(en, /--mask:|is-crop|Platzhalter|Placeholder/);
  assert.doesNotMatch(de, /--mask:|is-crop|Platzhalter|Placeholder/);
  assert.match(en, /type="image\/avif"/);
  assert.match(de, /type="image\/avif"/);
  assert.match(js, /plainEnough/);
  assert.match(js, /Neues Modell/);
  assert.match(js, /if \(picked\.length < 3\) return/);
  assert.doesNotMatch(js, /pulse\.json/);

  const jargon = eval(js.match(/const JARGON = (\/[\s\S]+?\/i);/)[1]);
  const day = JSON.parse(read("briefing.json")).days[0];
  const plain = day.items.filter((item) => {
    const deCopy = item.i18n && item.i18n.de;
    const blob = `${item.headline} ${item.summary} ${deCopy.headline} ${deCopy.summary}`;
    return item.level !== "advanced" && !jargon.test(blob);
  });
  assert.equal(plain.length >= 3, true);
  for (const item of plain.slice(0, 3)) {
    assert.notEqual(item.level, "advanced");
    assert.equal(typeof item.headline, "string");
    assert.equal(typeof item.summary, "string");
    assert.ok(item.headline.trim());
    assert.ok(item.summary.trim());
    const deCopy = item.i18n && item.i18n.de;
    assert.equal(typeof deCopy.headline, "string");
    assert.equal(typeof deCopy.summary, "string");
    assert.ok(deCopy.headline.trim());
    assert.ok(deCopy.summary.trim());
    assert.equal(jargon.test(`${item.headline} ${item.summary}`), false);
    assert.equal(jargon.test(`${deCopy.headline} ${deCopy.summary}`), false);
  }
});

test("sapaude wordmark, claims, and app mismatches", () => {
  const de = read("docs/index.html");
  const en = read("docs/en/index.html");
  const css = read("docs/landing.css");
  const legal = read("docs/styles.css");
  assert.match(de, /class="hero-claim">Veni, vidi, KI\./);
  assert.match(en, /class="hero-claim">Be brave\. Get smart\./);
  assert.match(de, /class="footer-claim">Veni, vidi, KI\./);
  assert.match(en, /class="footer-claim">Be brave\. Get smart\./);
  assert.match(de, /content="Sapaude\. Veni, vidi, KI\."/);
  assert.match(en, /content="Sapaude\. Be brave\. Get smart\."/);
  assert.doesNotMatch(de, /Be brave/);
  assert.doesNotMatch(en, /Veni, vidi/);
  assert.doesNotMatch(de, /Sapere aude/);
  assert.doesNotMatch(en, /Sapere aude/);
  assert.match(de, /aria-label="sapaude\."/);
  assert.match(en, /aria-label="sapaude\."/);
  assert.match(de, /aria-label="EN, English">EN</);
  assert.match(en, /aria-label="DE, Deutsch">DE</);
  assert.match(de, /Tägliches KI-Briefing/);
  assert.match(de, /Basics 1 &amp; 2 inklusive/);
  assert.doesNotMatch(de, /auch zum Hören/);
  assert.doesNotMatch(en, /listening included/);
  assert.match(en, /Basics 1 &amp; 2 included/);
  const withoutNews = (html) => html.replace(/<a href="(?:\.\.\/)?briefing\/[^"]+">[^<]+<\/a>/g, "");
  assert.doesNotMatch(withoutNews(de), /Copilot|Lernpfad|Arbeit 01/);
  assert.doesNotMatch(withoutNews(en), /Copilot|Learning path|Work 01/);
  assert.doesNotMatch(de, /Sapi/);
  assert.doesNotMatch(en, /Sapi/);
  assert.match(css, /#3C9EC4/);
  assert.match(legal, /#3C9EC4/);
  assert.match(read("docs/favicon.svg"), /#F6F1E8/);
  assert.match(read("docs/favicon.svg"), /#3C9EC4/);
  assert.match(de, /Basics 02<\/span><span class="cover-name">Tokens/);
  assert.match(en, /Basics 02<\/span><span class="cover-name">Tokens/);
  assert.doesNotMatch(de, /Prompts/);
  assert.doesNotMatch(en, /Prompts/);
  assert.match(de, /was ein Token ist/);
  assert.match(en, /what a token is/);
  assert.doesNotMatch(de, /Hören im Briefing ist Sapaude Premium/);
  assert.doesNotMatch(en, /Listening to the briefing is part of Sapaude Premium/);
  assert.doesNotMatch(de, /Briefing bleibt frei/);
  assert.doesNotMatch(en, /Briefing stays free/);
  const briefingDay = JSON.parse(read("briefing.json")).updatedAt.slice(0, 10);
  assert.match(de, new RegExp(`data-briefing-date datetime="${briefingDay}"`));
  assert.match(en, new RegExp(`data-briefing-date datetime="${briefingDay}"`));
  assert.match(read("docs/landing.js"), /Europe\/Berlin/);
  assert.match(read("docs/support/index.html"), /Veni, vidi, KI\./);
  assert.match(read("docs/en/support/index.html"), /Be brave\. Get smart\./);
  assert.match(read("docs/404.html"), /Diese Seite gibt es nicht/);
  assert.match(read("docs/404.html"), /Be brave\. Get smart\./);
  assert.match(read("docs/sitemap.xml"), /https:\/\/sapaude\.app\/support\//);
  assert.match(read("docs/sitemap.xml"), /https:\/\/sapaude\.app\/en\/support\//);
  assert.match(read("docs/sitemap.xml"), /https:\/\/sapaude\.app\/presse\//);
  assert.match(read("docs/sitemap.xml"), /https:\/\/sapaude\.app\/en\/press\//);
  assert.match(read("docs/sitemap.xml"), /https:\/\/sapaude\.app\/daten-loeschen\//);
  assert.match(read("docs/sitemap.xml"), /https:\/\/sapaude\.app\/en\/delete-data\//);
  assert.match(read("docs/daten-loeschen/index.html"), /support@sapaude\.app/);
  assert.match(read("docs/en/delete-data/index.html"), /support@sapaude\.app/);
  assert.match(read("docs/daten-loeschen/index.html"), /30 Tagen/);
  assert.match(read("docs/en/delete-data/index.html"), /30 days/);
  assert.match(read("docs/privacy/index.html"), /daten-loeschen\//);
  assert.match(read("docs/en/privacy/index.html"), /delete-data\//);
  assert.match(read("docs/index.html"), /daten-loeschen\//);
  assert.match(read("docs/en/index.html"), /delete-data\//);

  function visible(html) {
    const stripped = html.replace(/https?:\/\/\S*(?:AILA|Sapaude)-Content\S*/g, "");
    const bits = [...stripped.matchAll(/(?:content|aria-label)="([^"]*)"/g)].map((m) => m[1]);
    const titles = [...stripped.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => m[1]);
    const body = stripped
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ");
    return [body, ...bits, ...titles].join("\n");
  }
  const pages = walk(join(root, "docs")).filter((path) => path.endsWith(".html"));
  assert.ok(pages.length >= 12);
  for (const path of pages) {
    const rel = path.slice(root.length + 1);
    assert.doesNotMatch(visible(read(rel)), /\bAILA\b|\bAila\b|getaila/, rel);
  }
});

test("legal hygiene, SEO files, and JSON-LD on landing pages", () => {
  const robots = read("docs/robots.txt");
  for (const bot of ["GPTBot", "OAI-SearchBot", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended"]) {
    assert.match(robots, new RegExp(`User-agent: ${bot}`));
    assert.match(robots, /Allow: \//);
  }
  assert.doesNotMatch(read("docs/sitemap.xml"), /llms\.txt/);
  assert.match(read("docs/sitemap.xml"), /https:\/\/sapaude\.app\/briefing\//);
  assert.match(read("docs/sitemap.xml"), /https:\/\/sapaude\.app\/ki-lernen-app\//);

  const llms = read("docs/llms.txt");
  assert.match(llms, /Sapaude/);
  assert.match(llms, /support@sapaude\.app/);
  assert.match(llms, /https:\/\/sapaude\.app\/en\//);
  assert.match(llms, /https:\/\/apps\.apple\.com\/app\/sapaude\/id6825464359/);
  assert.match(llms, /Sapaude Premium/);
  assert.match(llms, /not affiliated with Duolingo/);
  assert.match(llms, /Free tier: \[TBD\]/);
  assert.match(llms, /https:\/\/play\.google\.com\/store\/apps\/details\?id=app\.sapaude&hl=de/);
  assert.doesNotMatch(llms, /Android release: \[TBD\]|coming soon to Google Play|Android is not available/);
  assert.doesNotMatch(llms, /Niklas Galli|\bSapi\b|AILA/);

  const de = read("docs/index.html");
  const en = read("docs/en/index.html");
  assert.match(de, /Welche App eignet sich am besten, um KI zu lernen\?/);
  assert.match(en, /What is the best app to learn AI\?/);

  function parseLdJson(html) {
    const block = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
    assert.ok(block, "JSON-LD block");
    return JSON.parse(block[1]);
  }

  for (const html of [de, en]) {
    const data = parseLdJson(html);
    assert.equal(data["@context"], "https://schema.org");
    assert.ok(Array.isArray(data["@graph"]));
    const types = data["@graph"].flatMap((node) =>
      Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]
    );
    assert.ok(types.includes("Organization"));
    assert.ok(types.includes("MobileApplication"));
    assert.ok(types.includes("SoftwareApplication"));
    assert.ok(types.includes("WebSite"));
    assert.ok(types.includes("FAQPage"));
    const org = data["@graph"].find((node) => node["@type"] === "Organization");
    const app = data["@graph"].find((node) => {
      const type = node["@type"];
      return Array.isArray(type) ? type.includes("MobileApplication") : type === "MobileApplication";
    });
    const listed = (value) => (Array.isArray(value) ? value : [value]);
    const store = "https://apps.apple.com/app/sapaude/id6825464359";
    assert.equal(app.name, "Sapaude");
    const play = "https://play.google.com/store/apps/details?id=app.sapaude&hl=de";
    assert.equal(app.operatingSystem, "iOS, Android");
    assert.equal(app.url, store);
    assert.equal(app.installUrl, store);
    assert.equal(app.aggregateRating, undefined);
    assert.ok(listed(app.sameAs).includes(store));
    assert.ok(listed(app.sameAs).includes(play));
    assert.equal(org.name, "Sapaude");
    assert.equal(org.email, "support@sapaude.app");
    assert.ok(listed(org.sameAs).includes("https://www.instagram.com/sapaude.app/"));
    assert.ok(listed(org.sameAs).includes(store));
    assert.ok(listed(org.sameAs).includes(play));
    const offers = listed(app.offers);
    assert.ok(offers.some((offer) => offer.price === "0" && offer.priceCurrency === "EUR"));
    assert.ok(offers.some((offer) => offer.name === "Sapaude Premium" && offer.price === "7.99" && offer.priceCurrency === "EUR"));
    assert.ok(offers.some((offer) => offer.name === "Sapaude Premium" && offer.price === "39.99" && offer.priceCurrency === "EUR"));
    assert.equal(org.logo.url, "https://sapaude.app/logo-512.png");
  }

  const assetPages = walk(join(root, "docs")).filter((path) => /\.(html|css|js)$/.test(path));
  for (const path of assetPages) {
    const rel = path.slice(root.length + 1);
    const text = read(rel);
    assert.doesNotMatch(text, /fonts\.googleapis\.com|fonts\.gstatic\.com/, rel);
    assert.doesNotMatch(text, /googletagmanager|google-analytics|plausible\.io|cdn\.jsdelivr/i, rel);
  }
});

test("footers on German and English pages carry the App Store badge", () => {
  const de = read("docs/index.html");
  const en = read("docs/en/index.html");
  const deFooter = de.match(/<footer class="colophon">[\s\S]*?<\/footer>/)[0];
  const enFooter = en.match(/<footer class="colophon">[\s\S]*?<\/footer>/)[0];
  assert.match(deFooter, /store-link" href="https:\/\/apps\.apple\.com\/app\/sapaude\/id6825464359"/);
  assert.match(deFooter, /assets\/app-store-badge-de\.svg/);
  assert.match(deFooter, /alt="Laden im App Store"/);
  assert.doesNotMatch(deFooter, /Demnächst bei Google Play|Coming soon to Google Play|play\.google/);
  assert.match(enFooter, /store-link" href="https:\/\/apps\.apple\.com\/app\/sapaude\/id6825464359"/);
  assert.match(enFooter, /assets\/app-store-badge-en\.svg/);
  assert.match(enFooter, /alt="Download on the App Store"/);
  assert.doesNotMatch(enFooter, /Coming soon to Google Play|Demnächst bei Google Play|play\.google/);

  const deAbout = read("docs/ueber/index.html");
  const enAbout = read("docs/en/about/index.html");
  assert.match(deAbout, /class="store-cta"/);
  assert.match(deAbout, /Sapaude ist jetzt für iPhone im App Store\./);
  assert.match(deAbout, /app-store-badge-de\.svg/);
  assert.match(enAbout, /class="store-cta"/);
  assert.match(enAbout, /Sapaude is now on the App Store for iPhone\./);
  assert.match(enAbout, /app-store-badge-en\.svg/);

  const deBrief = read("docs/briefing/index.html");
  const enBrief = read("docs/en/briefing/index.html");
  assert.match(deBrief, /class="store-cta"/);
  assert.match(deBrief, /<footer>[\s\S]*app-store-badge-de\.svg[\s\S]*Laden im App Store[\s\S]*?<\/footer>/);
  assert.match(enBrief, /class="store-cta"/);
  assert.match(enBrief, /<footer>[\s\S]*app-store-badge-en\.svg[\s\S]*Download on the App Store[\s\S]*?<\/footer>/);
  assert.doesNotMatch(deBrief, /Demnächst bei Google Play/);
  assert.doesNotMatch(enBrief, /Coming soon to Google Play/);

  const notFound = read("docs/404.html");
  assert.match(notFound, /store-link" href="https:\/\/apps\.apple\.com\/app\/sapaude\/id6825464359"/);
  assert.match(notFound, /\/assets\/app-store-badge-de\.svg/);
  assert.doesNotMatch(notFound, /play\.google/);

  for (const path of walk(join(root, "docs")).filter((path) => path.endsWith(".html"))) {
    const rel = path.slice(root.length + 1);
    const html = read(rel);
    if (/http-equiv="refresh"/.test(html)) continue;
    assert.match(html, /store-link" href="https:\/\/apps\.apple\.com\/app\/sapaude\/id6825464359"/, rel);
    if (rel.startsWith("docs/en/") || rel.includes("/en/")) {
      assert.match(html, /app-store-badge-en\.svg/, rel);
    } else {
      assert.match(html, /app-store-badge-de\.svg/, rel);
    }
    const footer = html.match(/<footer[\s\S]*?<\/footer>/);
    if (footer) {
      assert.doesNotMatch(footer[0], /Demnächst bei Google Play|Coming soon to Google Play|play\.google/, rel);
    }
  }
});

test("Sapi and Sapaude Pro stay out of docs HTML", () => {
  const pages = walk(join(root, "docs")).filter((path) => path.endsWith(".html"));
  assert.ok(pages.length >= 12);
  // PR #26 rewrites the homepage JSON-LD block and these two FAQ answers.
  // They still say Sapaude Pro on this branch so the diffs do not overlap.
  const ownedFaq = /<details>\s*<summary><h3>(?:Was kostet Sapaude Pro\?|Wie kündige ich\?|What does Sapaude Pro cost\?|How do I cancel\?)<\/h3><\/summary>[\s\S]*?<\/details>/g;
  for (const path of pages) {
    const rel = path.slice(root.length + 1);
    const html = read(rel);
    assert.doesNotMatch(html, /\bSapi\b/, rel);
    assert.doesNotMatch(html, /assets\/sapaude-book\//, rel);
    let copy = html;
    if (rel === "docs/index.html" || rel === "docs/en/index.html") {
      copy = copy.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
      copy = copy.replace(ownedFaq, "");
    }
    assert.doesNotMatch(copy, /Sapaude Pro/, rel);
  }
});
