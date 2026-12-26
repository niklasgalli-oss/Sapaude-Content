# Startseite sapaude.app

14 ganze Szenen auf einer Bühne. Dazwischen liegt je ein Übergang. Text blendet immer als Ganzes, das Gerät bleibt ganz im Bild.

Die Seite wählt ihre Fassung selbst, anhand von Eingabeart, Breite und Höhe (`sapaudeMode` in `gen.py`):

- **film**: PC mit Maus oder Trackpad, ab 1000 x 600. Scrollfilm. Wer mitten in einem Übergang stehen bleibt, bekommt die nächstliegende ganze Szene.
- **pages**: Handy, iPad und schmale Fenster. Eine Geste oder ein Tipp auf Weiter, eine Szene. Quer steht der Text links und das Gerät rechts, im Hochformat der Text oben.
- Wenig Bewegung: am PC eine ruhige Seite mit Standbildern, auf Handy und iPad ein einfaches Blenden.

Bewegung und Reaktionen:

- Szenenwechsel: Die nächste Fläche kommt als leicht gekippte Karte herein (`sheets` in `scene.js`), Texte und Karten folgen nacheinander (`parts`, `FROM`).
- Seitenwechsel: View Transitions nur mit CSS in `docs/start.css` und `docs/styles.css`. Unterseiten schieben sich als Karte darüber, zur Startseite gleiten sie wieder weg. Andere Browser wechseln wie gewohnt.
- Tiefe: Am PC laufen Gerät und Text verschieden schnell (`deep`), auf Handy und iPad nur im Übergang.
- Zeiger: nur mit Maus oder Trackpad. Gerät und Karten reagieren, der Vergleich lässt sich schieben, Knöpfe kommen entgegen.
- Tipp: Knöpfe, Links und Gerät geben nach. Ein Tipp auf das Gerät blättert weiter.
- Zurück von einer Unterseite führt zur selben Szene. Die Stelle steht im Verlaufseintrag (`history.state`), nicht in einem Speicher.

Dateien:

- `time.js` Szenen, Sprungmarken, Zeitstrahl des Films
- `cards.js` Farben und Kartentexte, Deutsch und Englisch
- `draw.js` flache Szenen und App-Bildschirme, als Vektor gezeichnet
- `scene.js` Maße und Übergänge
- `start.js` Fassung, Texte, Scrollen, Wischen, Tastatur
- `gen.py` schreibt `docs/index.html` und `docs/en/index.html`

Bauen:

    python3 web/gen.py
    npx esbuild web/start.js --bundle --format=esm --minify --target=es2022 --outfile=docs/start.js

Prüfen:

    node --test scripts/start.test.mjs scripts/render-pages.test.mjs
    node scripts/render-pages.mjs --check
