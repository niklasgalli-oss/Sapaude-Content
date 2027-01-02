# Viral-Picks App-Lektionen (Entwurf vom 02.01.2027)

Branch: `content/viral-picks-2027-01-02` (Entwurf, nicht auf `main` gemergt, nicht veröffentlicht).

## Dateien
- `drafts/viral-picks-2027-01-02.pulse.json`: 6 fertige Lektionen im exakten `pulse.schema.json`-Format (EN + DE, 4 `##`-Sektionen, verifizierte Quellen), geprüft gegen `scripts/validate.mjs`.
- `drafts/viral-picks-2027-01-02.cards.json`: Passende Karten- und Quiz-Entwürfe im Format von `AILA-Development/content/sapaude-content.json` inklusive direktem Prompt zum Ausprobieren.

## Übersicht der 8 geprüften Instagram-Reels

| # | Account | Reel | Status | Grund / Faktencheck |
|---|---|---|---|---|
| 1 | `@bendoescareer` | What kind of punk are you? (1,4 Mio.) | Behalten (adaptiert) | Alle 10 `-punk`-Genres sind echte Design-/Sci-Fi-Subgenres (im Video 10 inkl. Silkpunk). Adaptiert auf KI-Bild-Prompts (`pulse-2027-01-02-punk-aesthetics-image-prompts`). |
| 2 | `@starloom.in` | Glass Admin Dashboard (893K) | Gestrichen | 7,8 s stumme React/GSAP-Demo ohne KI-Inhalt, reiner Code-Lead-Magnet, Neon-Glassmorphism widerspricht der neuen ruhigen Sapaude-Markensprache. KI-Motion-Winkel wird sauberer über Pick 4 abgedeckt. |
| 3 | `@timbuildingapps` | App zu zufälligem Thema #3 (784K) | Behalten (adaptiert) | Serienformat (#1, #2, #3) + konkretes 1-Feature-Konzept (Preis in Arbeitsstunden). Adaptiert auf KI-Mikro-App-Scoping (`pulse-2027-01-02-one-feature-micro-apps-ai`). |
| 4 | `@smartduke_technologies` | Swinging-Logo-Hero / Fable 5.2 (457K) | Behalten (korrigiert) | Claude Fable 5.2 (Anthropic, Nov. 2026) und Pendulum-Template (Next.js/Three.js) verifiziert. Ein-Prompt-Versprechen korrigiert auf 4-Block-Motion-Spec (`pulse-2027-01-02-claude-fable-motion-prompts`). |
| 5 | `@smartduke_technologies` | Two colours look good... (373K) | Behalten (Top-Pick #1) | Entspricht der 60-30-10-Farbregel; ergänzt um WCAG-AA-Kontrastpflicht (4,5:1) und KI-UI-Prompting (`pulse-2027-01-02-color-rule-ai-ui`). |
| 6 | `@bendoescareer` | Five websites every vibe coder should know (331K) | Behalten (Top-Pick #2) | Alle 5 URLs HTTP 200. Korrigiert: Caption-Fehler 'Coconut UI' -> KokonutUI (`kokonutui.com`); Watermelon UI als sehr junges Repo (0 Stars) markiert; React Bits Pro-Stufe benannt (`pulse-2027-01-02-vibe-coding-ui-libraries`). |
| 7 | `@getripping` | New Claude Plugin 2.0 (252K) | Gestrichen | Irreführendes Framing: `getripping.com` ist kein offizielles Anthropic-Plugin, sondern ein kommerzieller Drittanbieter-Wrapper für lokales Claude Code; 2,3-Mio.-Angabe ist ungeprüfte Eigenwerbung. |
| 8 | `@fivecube.agency` | Pretty screens don't pay the bills (144K) | Behalten | Starke Produkt-UX-These, gestützt auf Nielsen-Norman-Usability-Heuristiken; adaptiert auf KI-Prototypen nach dem ersten Klick (`pulse-2027-01-02-second-click-ai-ux`). |
