# Erzeugt docs/index.html und docs/en/index.html. Aufruf aus dem Ordner web: python3 gen.py
import json,re,html,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','docs','')
T={
'de':dict(f='index.html',up='',url='https://sapaude.app/',loc=('de_DE','en_GB'),og='og-de.png',ogalt='Sapaude. Veni, vidi, KI.',wid='https://sapaude.app/#website',
 title='Sapaude | KI verstehen, Karte für Karte',desc='Sapaude ist der ruhige Feed für KI. Eine Karte, eine Idee, ein Satz, den du anwenden kannst. Für iPhone und Android, auf Deutsch und Englisch.',
 feats=['Feed aus einzelnen Karten: Erklärung, Übersicht, Heute, Anwendung','Hoch zum nächsten Thema, seitwärts tiefer ins selbe Thema','Suche, die einen Themen-Feed öffnet','KI-Level im Profil','Deutsch und Englisch'],
 skip='Zum Inhalt',nav=[('karten','Karten'),('suche','Suche'),('level','KI-Level'),('teams','Teams'),('faq','Fragen')],lang='<a href="en/" hreflang="en" lang="en">English</a>',menu='Menü',navl='Navigation',get='App holen',
 ios='Laden im App Store',play='Jetzt bei Google Play',
 h1='Der Feed, der dir KI erklärt.',sub='Eine Karte, eine Idee, ein Satz, den du anwenden kannst.',
 one=('Jede Karte erklärt genau eine Idee.','Eine gezeichnete Szene zeigt sie, ein kurzer Text ordnet sie ein.'),
 said='Am Ende steht immer, was du damit anfangen kannst.',use='Damit kannst du prüfen, ob eine Animation Orientierung gibt oder nur schmückt.',
 side=('Seitwärts gehst du tiefer.','Die nächste Karte bleibt beim Thema und wird genauer.'),
 next=('Hoch öffnet das nächste Thema.','Runter bringt dich zur vorherigen Karte zurück.'),
 map=('Du entscheidest, wie weit du gehst.','Es gibt keine Lektionen und keine feste Reihenfolge.'),
 kinds='Vier Arten von Karten, ein Format.',k=[('Erklärung','Eine Idee, einfach gezeichnet.'),('Übersicht','Was es gibt und was es unterscheidet.'),('Heute','Was heute zählt und warum.'),('Anwendung','Vorher und nachher im Vergleich.')],
 order=('Die Anwendung zeigt dir den Unterschied.','Vorher und nachher stehen nebeneinander, an einem Beispiel aus dem Arbeitsalltag.'),
 search=('Such ein Thema, und du bekommst einen Feed.','Statt einer Trefferliste öffnen sich Karten zu genau diesem Thema.'),
 where=('Tools und Creator im Überblick.','Im Themen-Feed liegen auch Übersichten. Sie zeigen, was wofür passt.'),
 level=('Dein KI-Level steht da, wo sonst Follower stehen.','Es wächst mit jeder Karte, fällt nie und schaltet nichts frei.','Beispielprofil'),
 tm='Artikel 4 des EU AI Act verlangt von Unternehmen, die KI‑Kompetenz ihrer Mitarbeitenden zu fördern. Sapaude for Teams hilft dabei. Bald verfügbar.',wl='Auf die Warteliste',wls='Warteliste',
 alt=dict(hero='Ein kleines schwarzes Quadrat zieht eine Spur und wird zur hellen Karte.',one='Die App mit der Karte Was UI Motion leistet.',side='Die Karte Unterbrechbare Übergänge, zwei Ebenen tiefer im selben Thema.',next='Die Karte Was aus dem Fenster fällt, ist weg.',kinds='Vier Karten nebeneinander: Erklärung, Übersicht, Heute und Anwendung.',order='Links ungeordnete Notizen, rechts drei abgehakte Beschlüsse.',search='Die Übersicht Motion Libraries mit GSAP, Motion und Animated.',where='Die Karte Welche Library wohin passt.',level='Ein Profil mit KI-Level 14 und vier Themenfeldern als Balken.'),
 fq='Häufige Fragen',faq=[
 ('Was ist Sapaude?','Sapaude ist ein ruhiger Feed für KI. Jede Karte erklärt eine Idee mit einer gezeichneten Szene, einem kurzen Text und einem Satz, den du anwenden kannst. Hoch öffnet das nächste Thema, seitwärts geht es tiefer in dasselbe Thema, runter zurück zur vorherigen Karte.'),
 ('Für wen ist Sapaude?','Für Leute, die KI verstehen wollen, ohne vom Fachjargon erschlagen zu werden. Für den Anfang genauso wie für alle, die KI schon im Beruf nutzen und genauer hinschauen wollen.'),
 ('Welche App eignet sich am besten, um KI zu lernen?','Es gibt nicht die eine App für alle. Sapaude passt, wenn du KI Karte für Karte verstehen willst, ohne Kursplan und ohne feste Reihenfolge. Wenn du einen Kurs mit Prüfung oder Zertifikat suchst, passt ein anderes Angebot besser.'),
 ('Was kostet Sapaude Premium?','Sapaude Premium ist ein Abo, monatlich oder jährlich. Es verlängert sich automatisch, wenn du nicht kündigst. Die Preise siehst du in der App, bevor du kaufst. Nur das Jahresabo hat eine Probezeit von einer Woche. Ob sie für dich gilt, zeigt der Store vor dem Kauf. Danach rechnet der Store automatisch ab, wenn du nicht mindestens 24 Stunden vor Ende der Probezeit kündigst. Das Monatsabo hat keine Probezeit und wird sofort abgerechnet. Auf dem iPhone laufen Verkauf und Abrechnung über Apple, auf Android über Google Play, nicht über diese Website.'),
 ('Wie kündige ich?','In dem Store, in dem du gekauft hast. Auf dem iPhone: Öffne Einstellungen, tippe auf deinen Namen, dann auf Abonnements, und kündige Sapaude Premium dort. Auf Android: Öffne Google Play, tippe auf dein Profilbild, dann auf Zahlungen und Abos, dann auf Abos, und kündige Sapaude Premium dort. Eine E-Mail an uns beendet das Abo bei Apple oder Google Play nicht, und das Löschen der App auch nicht.'),
 ('Welche Sprachen gibt es?','Deutsch und Englisch. Du stellst die Sprache in der App um.'),
 ('Auf welchen Geräten läuft Sapaude?','Auf dem iPhone über den App Store und auf Android über Google Play.'),
 ('Was passiert mit meinen Daten?','Gesehene und gespeicherte Karten, dein KI-Level, Einstellungen und ein optionaler Name bleiben auf deinem Gerät. Die App verlangt keinen Namen. Diese Website setzt keine Cookies und nutzt keine Tracker von Dritten. Die <a href="privacy/">Datenschutzerklärung</a> beschreibt es vollständig. Wie du die Daten löschst, steht unter <a href="daten-loeschen/">Daten löschen</a>.')],
 claim='Veni, vidi, KI.',end='Öffne Sapaude und fang mit einer Karte an.',
 foot=[('Sapaude',[('ueber/','Über Sapaude'),('presse/','Presse'),('support/','Support'),('https://www.instagram.com/sapaude.app/','Instagram')]),('Nachschlagen',[('glossar/','Glossar'),('briefing/','Textarchiv')]),('Rechtliches',[('impressum/','Impressum'),('privacy/','Datenschutz'),('daten-loeschen/','Daten löschen'),('nutzungsbedingungen/','Nutzungsbedingungen')])],
 fine='Diese Seite setzt keine Cookies und lädt keine Tracker von Dritten. Teile der Inhalte werden mit KI erstellt oder unterstützt. Die gezeigten Karten und Profile sind Beispiele. Apple, App Store und iPhone sind Marken von Apple Inc., eingetragen in den USA und anderen Ländern. Google Play ist eine Marke von Google LLC.',stop='Bewegung anhalten',go='Bewegung starten'),
'en':dict(f='en/index.html',up='../',url='https://sapaude.app/en/',loc=('en_GB','de_DE'),og='og.png',ogalt='Sapaude. Be brave. Get smart.',wid='https://sapaude.app/en/#website',
 title='Sapaude | Understand AI, card by card',desc='Sapaude is the calm feed for AI. One card, one idea, one sentence you can use. For iPhone and Android, in German and English.',
 feats=['A feed of single cards: Explanation, Overview, Today, In use','Up for the next topic, sideways to go deeper','Search that opens a topic feed','AI level in the profile','German and English'],
 skip='Skip to content',nav=[('karten','Cards'),('suche','Search'),('level','AI level'),('teams','Teams'),('faq','Questions')],lang='<a href="../" hreflang="de" lang="de">Deutsch</a>',menu='Menu',navl='Navigation',get='Get the app',
 ios='Download on the App Store',play='Get it on Google Play',
 h1='The feed that explains AI.',sub='One card, one idea, one sentence you can use.',
 one=('Every card explains exactly one idea.','A drawn scene shows it, a short text puts it in context.'),
 said='It always ends with what you can do with it.',use='Now you can tell whether an animation gives direction or only decorates.',
 side=('Sideways takes you deeper.','The next card stays on the topic and gets more precise.'),
 next=('Up opens the next topic.','Down takes you back to the previous card.'),
 map=('You decide how far you go.','There are no lessons and no fixed order.'),
 kinds='Four kinds of cards, one format.',k=[('Explanation','One idea, simply drawn.'),('Overview','What exists and how it differs.'),('Today','What matters today and why.'),('In use','Before and after, side by side.')],
 order=('See the difference it makes.','Before and after sit side by side, with an example from everyday work.'),
 search=('Search a topic and you get a feed.','Instead of a list of results, cards on exactly that topic open up.'),
 where=('Tools and creators at a glance.','Topic feeds hold overviews too. They show what fits where.'),
 level=('Your AI level sits where followers usually do.','It grows with every card, never drops, and unlocks nothing.','Sample profile'),
 tm='Article 4 of the EU AI Act asks companies to take measures that support AI literacy among their staff. Sapaude for Teams helps with that. Coming soon.',wl='Join the waitlist',wls='waitlist',
 alt=dict(hero='A small black square draws a trail and becomes a light card.',one='The app with the card What UI motion does.',side='The card Interruptible transitions, two levels deeper in the same topic.',next='The card What leaves the window is gone.',kinds='Four cards side by side: Explanation, Overview, Today, and In use.',order='Messy notes on the left, three ticked decisions on the right.',search='The overview Motion libraries with GSAP, Motion, and Animated.',where='The card Which library goes where.',level='A profile with AI level 14 and four topics as bars.'),
 fq='Common questions',faq=[
 ('What is Sapaude?','Sapaude is a calm feed for AI. Every card explains one idea with a drawn scene, a short text, and one sentence you can use. Up opens the next topic, sideways goes deeper into the same topic, down takes you back to the previous card.'),
 ('Who is Sapaude for?','For people who want to understand AI without being buried in jargon. For complete beginners, and for anyone who already uses AI at work and wants to look closer.'),
 ('What is the best app to learn AI?','There is no single app for everyone. Sapaude fits if you want to understand AI card by card, without a course plan and without a fixed order. If you need a course with an exam or a certificate, another offer fits better.'),
 ('What does Sapaude Premium cost?','Sapaude Premium is a subscription, monthly or yearly. It renews automatically unless you cancel. You see the prices in the app before you buy. Only the yearly plan has a one-week trial. The store shows whether it applies to you before you buy. After that, the store bills automatically unless you cancel at least 24 hours before the trial ends. The monthly plan has no trial and is billed immediately. On iPhone, Apple sells and bills it. On Android, Google Play does. This website does not.'),
 ('How do I cancel?','In the store where you bought it. On iPhone: open Settings, tap your name, then Subscriptions, and cancel Sapaude Premium there. On Android: open Google Play, tap your profile picture, then Payments and subscriptions, then Subscriptions, and cancel Sapaude Premium there. An email to us does not end a subscription with Apple or Google Play, and neither does deleting the app.'),
 ('Which languages are there?','German and English. You switch the language in the app.'),
 ('Which devices does Sapaude run on?','On iPhone through the App Store and on Android through Google Play.'),
 ('What happens to my data?','Cards you have seen or saved, your AI level, settings, and an optional name stay on your device. The app does not require a name. This website sets no cookies and uses no third-party trackers. The <a href="privacy/">privacy policy</a> is the full account. How to delete the data is on <a href="delete-data/">Delete your data</a>.')],
 claim='Be brave. Get smart.',end='Open Sapaude and start with one card.',
 foot=[('Sapaude',[('about/','About'),('press/','Press'),('support/','Support'),('https://www.instagram.com/sapaude.app/','Instagram')]),('Look up',[('glossary/','Glossary'),('briefing/','Text archive')]),('Legal',[('../impressum/','Impressum'),('privacy/','Privacy'),('delete-data/','Delete your data'),('terms/','Terms')])],
 fine='This page sets no cookies and loads no third-party trackers. Some content is generated or assisted by AI. The cards and profiles shown are examples. Apple, App Store, and iPhone are trademarks of Apple Inc., registered in the U.S. and other countries. Google Play is a trademark of Google LLC.',stop='Pause motion',go='Resume motion')}
APP='https://apps.apple.com/app/sapaude/id6825464359'
def page(l,t):
    up=t['up'];E=html.escape;play=f'https://play.google.com/store/apps/details?id=app.sapaude&hl={l}'
    store=f'<div class="store"><a class="badge ios" href="{APP}"><img src="{up}assets/app-store-badge-{l}.svg" alt="{t["ios"]}" width="144" height="48"></a><a class="badge play" href="{E(play)}"><img src="{up}assets/start/google-play-badge-{l}.png" alt="{t["play"]}" width="186" height="72"></a></div>'
    still=lambda n,lazy=True:f'<img class="still" src="{up}assets/start/still-{n}-{l}.webp" alt="{E(t["alt"][n])}" width="{2400 if n=='kinds' else 1200}" height="{860 if n=='kinds' else 900}"{" loading=\"lazy\"" if lazy else ""}>'
    plain=lambda s:re.sub(r'<[^>]+>','',s)
    graph=[{"@type":"Organization","@id":"https://sapaude.app/#organization","name":"Sapaude","url":"https://sapaude.app/","sameAs":["https://www.instagram.com/sapaude.app/",APP,play],"logo":{"@type":"ImageObject","url":"https://sapaude.app/logo-512.png","width":512,"height":512},"email":"support@sapaude.app","contactPoint":{"@type":"ContactPoint","contactType":"customer support","email":"support@sapaude.app","availableLanguage":["de","en"]}},
     {"@type":"WebSite","@id":t['wid'],"url":t['url'],"name":"Sapaude","inLanguage":l,"publisher":{"@id":"https://sapaude.app/#organization"},"description":t['desc']},
     {"@type":["MobileApplication","SoftwareApplication"],"@id":"https://sapaude.app/#app","name":"Sapaude","operatingSystem":"iOS, Android","url":APP,"installUrl":APP,"sameAs":[APP,play],"applicationCategory":"EducationalApplication","description":t['desc'],"inLanguage":["de","en"],"featureList":t['feats'],"publisher":{"@id":"https://sapaude.app/#organization"}},
     {"@type":"FAQPage","@id":t['url']+"#faq","inLanguage":l,"mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":plain(a)}} for q,a in t['faq']]}]
    cap=lambda n,h,p,extra='',cls='',tag='h2',pic=True:f'''  <section class="cap {cls}" data-cap="{n}">
    <div class="in"><{tag}>{h}</{tag}><p>{p}</p>{extra}</div>{still(n) if pic else ""}
  </section>
'''
    return f'''<!DOCTYPE html>
<html lang="{l}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex">
  <meta name="apple-itunes-app" content="app-id=6825464359">
  <title>{t['title']}</title>
  <meta name="description" content="{t['desc']}">
  <link rel="canonical" href="{t['url']}">
  <link rel="alternate" hreflang="{l}" href="{t['url']}">
  <link rel="alternate" hreflang="{'en' if l=='de' else 'de'}" href="https://sapaude.app/{'en/' if l=='de' else ''}">
  <link rel="alternate" hreflang="x-default" href="https://sapaude.app/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Sapaude">
  <meta property="og:locale" content="{t['loc'][0]}">
  <meta property="og:locale:alternate" content="{t['loc'][1]}">
  <meta property="og:title" content="{t['title']}">
  <meta property="og:description" content="{t['desc']}">
  <meta property="og:url" content="{t['url']}">
  <meta property="og:image" content="https://sapaude.app/{t['og']}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{t['ogalt']}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{t['title']}">
  <meta name="twitter:description" content="{t['desc']}">
  <meta name="twitter:image" content="https://sapaude.app/{t['og']}">
  <meta name="twitter:image:alt" content="{t['ogalt']}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <link rel="icon" href="{up}favicon.ico" sizes="any">
  <link rel="icon" href="{up}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{up}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{up}apple-touch-icon.png">
  <link rel="manifest" href="{up}site.webmanifest">
  <meta name="theme-color" content="#8C2034">
  <link rel="preload" href="{up}assets/start/inter-display-SemiBold.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="{up}assets/start/inter-Regular.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{up}start.css">
  <script type="application/ld+json">
{json.dumps({"@context":"https://schema.org","@graph":graph},ensure_ascii=False,indent=2)}
  </script>
  <script>if(!matchMedia("(prefers-reduced-motion: reduce),(max-height: 599px) and (min-aspect-ratio: 17/20),(max-height: 479px)").matches)document.documentElement.classList.add("film")</script>
  <script type="module" src="{up}start.js"></script>
</head>
<body>
<a class="skip" href="#karten">{t['skip']}</a>
<header class="nav" id="nav">
  <a class="brand" href="./" aria-label="sapaude.">sapaude<i aria-hidden="true"></i></a>
  <nav aria-label="{t['navl']}" id="menu">{''.join(f'<a href="#{i}">{n}</a>' for i,n in t['nav'])}{t['lang']}</nav>
  <a class="pill" href="#app-holen">{t['get']}</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="{t['menu']}"><span></span><span></span></button>
</header>
<div class="film-track" id="film">
<div class="stage">
<canvas id="stage" aria-hidden="true"></canvas>
<main>
  <section class="cap hero wine" data-cap="hero">
    <div class="in"><h1>{t['h1']}</h1><p>{t['sub']}</p>{store}</div>{still('hero',False)}
  </section>
  <div id="karten"></div>
{cap('one',*t['one'],cls='mid')}  <section class="cap said" data-cap="said">
    <div class="in"><p class="lead">{t['said']}</p><p class="big">{t['use']}</p></div>
  </section>
{cap('side',*t['side'],cls='mid wine3')}{cap('next',*t['next'],cls='mid olive')}{cap('map',*t['map'],cls='mid dark',pic=False)}  <section class="cap kinds dark" data-cap="kinds">
    <div class="in"><h2>{t['kinds']}</h2></div>{still('kinds')}
    <ul class="kind">{''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a,b in t['k'])}</ul>
  </section>
{cap('order',*t['order'],cls='mid alt khaki')}  <div id="suche"></div>
{cap('search',*t['search'],cls='mid alt green')}{cap('where',*t['where'],cls='mid alt gold')}  <div id="level"></div>
{cap('level',t['level'][0],t['level'][1],f'<p class="note">{t["level"][2]}</p>',cls='mid alt')}  <section class="cap mid petrol" id="teams" data-cap="teams">
    <div class="in"><h2>Sapaude for Teams</h2><p>{t['tm']}</p><a class="pill light" href="mailto:support@sapaude.app?subject=Sapaude%20for%20Teams%20{t['wls']}">{t['wl']}</a></div>
  </section>
  <section class="cap faq" id="faq" data-cap="faq">
    <h2>{t['fq']}<i class="dot" aria-hidden="true"></i></h2>
    <div class="faq-view"><div class="faq-list">
{chr(10).join(f"""<details>
        <summary><h3>{q}</h3></summary>
        <p class="prose">{a}</p>
      </details>""" for q,a in t['faq'])}
    </div></div>
  </section>
  <section class="cap end blue" id="app-holen" data-cap="claim">
    <div class="in"><h2 class="claim">{t['claim']}</h2><p>{t['end']}</p>{store}</div>
  </section>
</main>
<footer class="cap dark" data-cap="foot">
  <div class="foot">
    <div class="who"><a class="brand" href="./" aria-label="sapaude.">sapaude<i aria-hidden="true"></i></a><p><a href="mailto:support@sapaude.app">support@sapaude.app</a></p><button class="calm" type="button" data-go="{t['go']}">{t['stop']}</button></div>
    {''.join(f'<nav aria-label="{a}">'+''.join(f'<a href="{h}">{n}</a>' for h,n in b)+'</nav>' for a,b in t['foot'])}
    <p class="fine">{t['fine']}</p>
  </div>
</footer>
</div>
</div>
</body>
</html>
'''
for l,t in T.items(): open(D+t['f'],'w').write(page(l,t))
