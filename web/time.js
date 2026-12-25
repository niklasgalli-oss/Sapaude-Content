// Die Szenen der Startseite. Jede steht als ganzes Bild. Dazwischen liegt je ein Übergang.
export const SCENES = ["hero", "one", "said", "side", "next", "map", "kinds", "order", "search", "where", "level", "faq", "claim", "foot"];
export const GOTO = { film: 0, karten: 1, tiefe: 3, suche: 8, level: 10, faq: 11, "app-holen": 12, fuss: 13 };
// Diese Szenen bauen sich nach der Ankunft auf. weg: Scrollweg am PC, zeit: Sekunden auf Handy und iPad
export const INNER = { said: { weg: 0.4, zeit: 1.1 }, order: { weg: 0.5, zeit: 1.7 } };
const TRANS = 0.42, LONG = { search: 0.7 }, HOLD = 0.56, ENDS = { hero: 0.25, foot: 0.12 };

// Der Scrollfilm am PC. 1 = eine Bildschirmhöhe Weg. x zählt Szenen: Bei jeder ganzen Zahl steht eine Szene vollständig
export const share = (i) => (INNER[SCENES[i]] ? 0.5 : 1); // Anteil des Übergangs zwischen Szene i - 1 und i
export function filmPlan() {
  const rest = [[0, ENDS.hero]], segs = []; let at = ENDS.hero;
  for (let i = 1; i < SCENES.length; i++) { const go = LONG[SCENES[i]] || TRANS, inner = INNER[SCENES[i]]?.weg || 0, hold = ENDS[SCENES[i]] ?? HOLD; segs.push([at, go, inner]); at += go + inner; rest.push([at, at + hold]); at += hold; }
  return {
    rest, end: at,
    x(s) { let x = 0; for (let i = 0; i < segs.length; i++) { const [a, go, inner] = segs[i], f = share(i + 1); if (s <= a) break; x = s < a + go ? i + (f * (s - a)) / go : s < a + go + inner ? i + f + ((1 - f) * (s - a - go)) / inner : i + 1; } return x; },
  };
}
// Bleibt jemand mitten in einem Übergang stehen, kommt die nächstliegende ganze Szene
export const nearest = (x) => { const i = Math.floor(x), f = x - i; return f === 0 ? i : f < share(i + 1) / 2 ? i : i + 1; };
