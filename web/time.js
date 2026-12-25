// Der Zeitstrahl des Films. 1 = eine Bildschirmhöhe Scrollweg. Reihenfolge und Längen stehen nur hier.
const PLAN = [
  ["hero", 0.2], ["shrink", 0.95], ["card", 0.5],
  ["lift", 0.85], ["said", 0.4],
  ["side1", 0.8], ["deep1", 0.35], ["side2", 0.65], ["deep2", 0.4],
  ["up", 0.75], ["fall", 0.7],
  ["out", 0.95], ["map", 0.8],
  ["types", 0.95], ["kinds", 0.7],
  ["full", 0.8], ["order", 0.95], ["after", 0.3],
  ["pill", 0.7], ["typing", 0.65], ["open", 0.85], ["found", 0.4],
  ["gold", 0.85], ["where", 0.4],
  ["bars", 0.8], ["profile", 0.9], ["level", 0.5],
  ["team", 0.85], ["teams", 0.55],
  ["rows", 0.8], ["faqRun", 0], ["faq", 0.55],
  ["flood", 0.75], ["claim", 0.65], ["foot", 0.55], ["footRun", 0],
];
export function timeline(faq = 0, foot = 0) {
  const T = {}; let at = 0;
  for (const [name, len] of PLAN) { const l = name === "faqRun" ? faq : name === "footRun" ? foot : len; T[name] = [at, at + l]; at += l; }
  T.end = at;
  T.goto = { film: 0, karten: T.card[0] + 0.25, tiefe: T.deep1[0] + 0.15, suche: T.typing[1] - 0.02, level: T.level[0] + 0.3, teams: T.teams[0] + 0.3, faq: T.rows[1] + 0.05, "app-holen": T.claim[0] + 0.5, fuss: at };
  return T;
}
