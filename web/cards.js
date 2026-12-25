// Texte der gezeichneten App. Titel und Sätze der Karten stammen aus den freigegebenen App-Bildern und dem Kartenbestand der App.
export const C = { ink: "#141211", paper: "#F7F2E8", stone: "#C7C4B8", soft: "#6A665E", mute: "#A7A49A", wine: "#8C2034", wine2: "#6F1829", wine3: "#541220", olive: "#4B572A", khaki: "#C9C383", green: "#1E5845", gold: "#D9A442", pink: "#D9ABA4", blue: "#3C9EC4", petrol: "#1F6E8C" };
const de = {
  tabs: ["Start", "Suche", "Gespeichert", "Profil"], more: "Vertiefen", save: "Speichern", query: "Motion Libraries", topics: ["UI Motion", "KI-Coding", "Tools und Workflows", "Modelle in der Praxis"],
  stats: ["KI-Level", "Gespeichert", "Vertieft"], grow: "Dein Level wächst mit jeder Karte, die du ansiehst, vertiefst oder speicherst. Es fällt nie und schaltet nichts frei.", rows: ["Einstellungen", "Abo verwalten", "Käufe wiederherstellen"],
  before: "Vorher", after: "Nachher", web: "Website", app: "App", bubble: "Bitte kurz und per Du",
  cards: {
    motion: { topic: "UI Motion", type: "Erklärung", title: ["Was UI", "Motion leistet"], idea: "Motion zeigt, woher ein Element kommt und wohin es geht. Ohne diesen Hinweis wirkt ein Screenwechsel wie ein harter Schnitt.", use: "Damit kannst du prüfen, ob eine Animation Orientierung gibt oder nur schmückt." },
    curve: { topic: "UI Motion", type: "Erklärung", title: ["Dauer", "und Kurve"], idea: "Kurze Wege brauchen kurze Zeiten. Ease out startet zügig und kommt ruhig an. Lineare Kurven wirken mechanisch.", use: "Damit kannst du eine Transition unter 300 ms halten und ruhig enden lassen." },
    grab: { topic: "UI Motion", type: "Erklärung", title: ["Unterbrechbare", "Übergänge"], idea: "Ein Sheet, das noch einfährt, muss dem Finger folgen können. Die Bewegung startet vom aktuellen Wert.", use: "Damit kannst du ein Sheet in der Mitte greifen, ohne dass es erst zu Ende springt." },
    window: { topic: "Modelle in der Praxis", type: "Erklärung", title: ["Was aus dem", "Fenster fällt, ist weg"], idea: "Ein Modell arbeitet nur mit dem, was gerade in sein Kontextfenster passt. In langen Chats rutscht der Anfang heraus.", use: "Damit kannst du wichtige Vorgaben rechtzeitig wiederholen." },
    notes: { topic: "Tools und Workflows", type: "Anwendung", title: ["Aus Notizen wird", "ein Protokoll"], idea: "Vorher zwei Seiten Stichworte, nachher drei Beschlüsse mit Termin.", use: "Damit kannst du abschätzen, ob sich das für dein nächstes Meeting lohnt." },
    libs: { topic: "Motion Libraries", type: "Übersicht", find: true, title: ["Motion Libraries", "im Überblick"], idea: "GSAP, Motion und Animated lösen dieselbe Aufgabe: Sie bringen Elemente in Bewegung. Die Library ist das Werkzeug, nicht das Ziel.", use: "Damit kannst du entscheiden, ob dein nächster Screen eine Library braucht oder die Plattform reicht." },
    where: { topic: "Motion Libraries", type: "Übersicht", find: true, title: ["Welche Library", "wohin passt"], idea: "GSAP und Motion arbeiten auf der Website, Animated in der App. Entscheidend ist der Ort, nicht der bekannteste Name.", use: "Damit kannst du dein Werkzeug in einem Satz begründen." },
    today: { topic: "UI Motion", type: "Heute", title: ["Heute zählt", "Unterbrechung"], idea: "Eine Animation, die man nicht abbrechen kann, blockiert den nächsten Tipp. Gute Motion folgt dem Finger.", use: "Damit kannst du heute prüfen, ob ein zweiter Tipp sie sofort übernimmt." },
  },
  map: [
    ["Motion Libraries", [0, ["GSAP auf", "einen Blick"], ["Motion für React", "Oberflächen"], ["GSAP Timeline", "statt Kette"], ["Variants halten", "Zustände"], ["Welche Library", "wohin gehört"]]],
    ["UI Motion", [0, 0, 0, ["Spring statt", "starrer Dauer"], ["Eine Choreografie,", "ein Fokus"], ["Motion Tokens", "im System"]]],
    ["Modelle in der Praxis", [0, ["Wie groß ein", "Fenster ist"], ["Warum die Mitte", "untergeht"], ["Wichtiges", "ans Ende"], ["Wann ein neuer", "Chat hilft"], ["Was ein Token", "kostet"]]],
    ["Tools und Workflows", [0, ["Was in die", "Notiz gehört"], ["Den Ton", "vorgeben"], ["Ergebnisse", "gegenlesen"], ["Eine Vorlage", "daraus machen"], ["Wann du es", "selbst schreibst"]]],
    ["UI Motion", [0, ["Press", "statt Hover"], ["Haptik nur", "bei Absicht"], ["Frames auf dem", "Gerät messen"], ["Stagger sparsam", "setzen"], ["Zustand ohne", "Bewegung zeigen"]]],
  ],
};
const en = {
  tabs: ["Home", "Search", "Saved", "Profile"], more: "Go deeper", save: "Save", query: "Motion libraries", topics: ["UI motion", "AI coding", "Tools and workflows", "Models in practice"],
  stats: ["AI level", "Saved", "Deepened"], grow: "Your level grows with every card you view, deepen, or save. It never drops and it unlocks nothing.", rows: ["Settings", "Manage subscription", "Restore purchases"],
  before: "Before", after: "After", web: "Website", app: "App", bubble: "Keep it short, please",
  cards: {
    motion: { topic: "UI motion", type: "Explanation", title: ["What UI", "motion does"], idea: "Motion shows where an element comes from and where it goes. Without that cue, a screen change feels like a hard cut.", use: "Now you can tell whether an animation gives direction or only decorates." },
    curve: { topic: "UI motion", type: "Explanation", title: ["Duration", "and curve"], idea: "Short distances need short times. Ease out starts fast and arrives calmly. Linear curves feel mechanical.", use: "Now you can keep a transition under 300 ms and let it settle." },
    grab: { topic: "UI motion", type: "Explanation", title: ["Interruptible", "transitions"], idea: "A sheet that is still sliding in has to follow the finger. The motion starts from its current value.", use: "Now you can grab a sheet halfway without it jumping to the end first." },
    window: { topic: "Models in practice", type: "Explanation", title: ["What leaves the", "window is gone"], idea: "A model only works with what fits in its context window right now. In long chats, the beginning slips out.", use: "Now you can repeat important instructions in time." },
    notes: { topic: "Tools and workflows", type: "In use", title: ["Notes turn", "into minutes"], idea: "Before: two pages of keywords. After: three decisions, each with a date.", use: "Now you can judge whether it is worth it for your next meeting." },
    libs: { topic: "Motion libraries", type: "Overview", find: true, title: ["Motion libraries", "at a glance"], idea: "GSAP, Motion, and Animated solve the same task: they set elements in motion. The library is the tool, not the goal.", use: "Now you can decide whether your next screen needs a library or the platform is enough." },
    where: { topic: "Motion libraries", type: "Overview", find: true, title: ["Which library", "goes where"], idea: "GSAP and Motion work on the website, Animated in the app. The place decides, not the best-known name.", use: "Now you can justify your tool in one sentence." },
    today: { topic: "UI motion", type: "Today", title: ["Today it is about", "interruption"], idea: "An animation you cannot interrupt blocks the next tap. Good motion follows the finger.", use: "Now you can check today whether a second tap takes over at once." },
  },
  map: [
    ["Motion libraries", [0, ["GSAP at", "a glance"], ["Motion for", "React screens"], ["GSAP timeline,", "not a chain"], ["Variants", "hold states"], ["Which library", "belongs where"]]],
    ["UI motion", [0, 0, 0, ["Springs, not", "fixed times"], ["One movement,", "one focus"], ["Motion tokens", "in the system"]]],
    ["Models in practice", [0, ["How big a", "window is"], ["Why the middle", "gets lost"], ["Put key points", "at the end"], ["When a new", "chat helps"], ["What a", "token costs"]]],
    ["Tools and workflows", [0, ["What belongs", "in the note"], ["Setting", "the tone"], ["Checking", "the result"], ["Turning it into", "a template"], ["When to write", "it yourself"]]],
    ["UI motion", [0, ["Press,", "not hover"], ["Haptics only", "on purpose"], ["Measure frames", "on the device"], ["Stagger with", "restraint"], ["Show state", "without motion"]]],
  ],
};
export const TEXT = { de, en };
