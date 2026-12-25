# Startseite sapaude.app, Entwurf 4 (25.12.2026)

Ein durchgehender Scroll-Film auf einer Bühne. Die Seite verhält sich wie der Feed der App: hoch öffnet das nächste Thema, seitwärts geht es tiefer.

- `time.js` Zeitstrahl und Sprungmarken
- `cards.js` Farben und Kartentexte, Deutsch und Englisch
- `draw.js` flache Szenen und App-Bildschirme, als Vektor gezeichnet
- `scene.js` Kamera und Übergänge
- `start.js` Texte, Menü, Fokus, Fragen
- `gen.py` schreibt `docs/index.html` und `docs/en/index.html`

Bauen:

    python3 web/gen.py
    npx esbuild web/start.js --bundle --format=esm --minify --target=es2022 --outfile=docs/start.js

Prüfen:

    node --test scripts/start.test.mjs scripts/render-pages.test.mjs
    node scripts/render-pages.mjs --check

Vor einer Veröffentlichung:

- `noindex` in beiden Startseiten entfernen
- `scripts/landing.test.mjs` beschreibt noch den alten Aufbau und muss ersetzt werden
- Unterseiten und Nutzungsbedingungen an das neue Konzept anpassen
- erst veröffentlichen, wenn die neue App in beiden Stores ist
