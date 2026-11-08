# Tests — Ansloos conceptdemo

Uitgevoerd op 8 november 2026 in de ontwikkelomgeving (Node v22.20.0, Python 3.12.14). Resultaten worden eerlijk gerapporteerd: wat automatisch uitgevoerd is, staat onder "Uitgevoerd"; wat een browser vergt, staat onder "Nog handmatig uit te voeren" met concrete stappen.

## A. Uitgevoerde tests (automatisch)

| # | Test | Resultaat |
| --- | --- | --- |
| A1 | JS-syntaxcontrole: `node --check app.js` en `node --check config.example.js` | ✅ Beide geldig |
| A2 | Lokale linkcontrole: elk `href`/`src` in `index.html` en `privacy.html` verwijst naar een bestaand bestand (exclusief `#`, `tel:`, `mailto:`) | ✅ Alle bestanden bestaan |
| A3 | Ankercontrole: elke `href="#…"` heeft een overeenkomstig `id`; geen dubbele id's per pagina | ✅ OK |
| A4 | JS→DOM-koppeling: elk `#id` waarnaar `app.js` verwijst bestaat in `index.html` | ✅ OK |
| A5 | Verboden patronen in `app.js`/`config.example.js`: `fetch(`, `XMLHttpRequest`, `localStorage`, `sessionStorage`, `sendBeacon`, `WebSocket`, `import(` | ✅ Geen enkele (enige treffers staan in commentaar dat expliciet zegt dat netwerkcode afwezig is) |
| A6 | Geen `<form action>`-attributen, geen inline event handlers (`on…=`) in HTML | ✅ OK |
| A7 | Eén H1 per pagina; `lang="nl-BE"`; `noindex, nofollow` op beide pagina's | ✅ OK (index: h1=1, privacy: h1=1) |
| A8 | Hero-afbeelding niet lazy; 3 projectafbeeldingen wel `loading="lazy"` | ✅ OK |
| A9 | Externe URL-audit in HTML/CSS/JS | ✅ Slechts 2 voorkomens, geen automatische requests: (1) `https://schema.org` in JSON-LD `@context` — browsers downloaden dit niet; (2) een gewone hyperlink naar de Gegevensbeschermingsautoriteit in `privacy.html` — wordt pas geladen als de bezoeker erop klikt |
| A10 | Formaatcontrole: `styles.css` + `app.js` samen **39,4 kB** ongecomprimeerd (grens: 100 kB); assets samen **5,3 kB** (grens: 500 kB) | ✅ OK |
| A11 | Chatlogica (geëxtraheerde zuivere functie `zoekAntwoord`): 16/16 testcases correct, waaronder prijs→geen prijsindicatie, asbest/dragende muur→verwijzen naar vakman, reactietermijn→geen belofte, onbekend→"Dat kan Luc persoonlijk beoordelen." | ✅ 16/16 |
| A12 | Bestandsformaatweergave `formaatGrootte`: 5 MB → "5,0 MB", 2048 bytes → "2 kB" | ✅ OK |
| A13 | HTTP-sigaretst via `python3 -m http.server 8080`: `index.html`, `privacy.html`, `styles.css`, `app.js`, `config.example.js` en alle 5 SVG-assets → status **200** | ✅ 10/10 resources OK |
| A14 | Contrastverhoudingen (WCAG-berekening, tekst/volgorde volgens css-palet) | ✅ Alle 12 gemeten paren ≥ 7:1 — ruim boven AA (4,5:1): normale tekst 12,40; zachte tekst 7,55; knoptekst op accent 7,64; link op wit 10,34; foutmelding 7,26; banner 12,25; footer-tekst 10,42; footer-link 8,40; chat-user 9,88; chat-tekst op tint 10,96; kicker 9,01 |

**Opmerking bij A14:** focusindicatie gebruikt een extra blauwe outline (#1c4f8c, 3 px) die visueel onderscheiden is van alle achtergrondkleuren; eindcontrole in de browser blijft handmatig (B4).

## B. Nog handmatig uit te voeren (browser vereist)

Deze omgeving heeft geen browser; npm-installatie is geblokkeerd, dus headless browsertests konden niet automatisch draaien. Voer het volgende uit in Chrome/Edge/Firefox (recentste versies; native `<dialog>` vereist, beschikbaar sinds 2022):

**Start:** `cd ansloos-demo && python3 -m http.server 8080` → open `http://localhost:8080`.

| # | Test | Verwacht resultaat |
| --- | --- | --- |
| B1 | Console openen (F12) bij laden van beide pagina's en bij elke actie (navigatie, formulier, chat) | Geen consolefouten of -waarschuwingen |
| B2 | Netwerk-tab (F12) leegmaken, pagina herladen, volledige flow doorlopen: navigatie, FAQ openen, formulier invullen + "Aanvraag simuleren", chat openen en vragen stellen | Geen externe verzoeken: alleen localhost-resources |
| B3 | Toetsenbord: Tab vanaf paginastart → skiplink → menu → alle secties → formulier → chat; radio's met pijltjestoetsen; FAQ met Enter/spatie; dialogen sluiten met Esc | Volledige bediening; focus altijd zichtbaar (blauwe outline); Esc sluit dialogen en focus keert terug naar de opende knop |
| B4 | Focusindicatie controleren op alle interactieve elementen (knoppen, links, velden, samenvattingen, chat) | Minimaal 3 px outline, duidelijk zichtbaar op elke achtergrond |
| B5 | Viewports 360, 390, 768 en 1440 px (devtools responsive) horizontaal scrollen | Geen horizontale overflow; mobiele CTA-balk bedekt geen inhoud (pagina heeft onderpadding); chatknop zit boven de CTA-balk op mobiel |
| B6 | Ongeldige invoer: leeg formulier → "Aanvraag simuleren" | Concrete foutmeldingen aan de velden (dienst, gemeente, omschrijving, naam, e-mail), focus springt naar het eerste foutieve veld, `aria-invalid` gezet; fout verdwijnt bij corrigeren |
| B7 | Ongeldig e-mailadres (`test@`) | Melding "Vul een geldig e-mailadres in, bv. naam@voorbeeld.be." gekoppeld aan het veld |
| B8 | Upload: 6 foto's selecteren | Vijf toegevoegd + foutmelding "Maximaal 5 foto's…" (in `role="alert"`-regio) |
| B9 | Upload: bestand > 5 MB | Geweigerd met naam en grootte in de melding |
| B10 | Upload: SVG- of ander type (bv. .txt met jpg-extensie) | Geweigerd: "niet toegestaan. Gebruik JPEG, PNG of WebP." |
| B11 | Preview + verwijderen: foto toevoegen, thumbnail bekijken, op "Verwijderen" klikken | Preview verdwijnt, teller ("x van maximaal 5") klopt, object-URL wordt opgeruimd (geen geheugenlek) |
| B12 | Geldige aanvraag → "Aanvraag simuleren" | Dialoog met overzicht (alle velden + fotonamen) en "Demo: niets verstuurd" + voorbeeldbevestiging; niets in het netwerktab |
| B13 | Pagina vernieuwen na invullen | Alle invoer weg (in-memory only) |
| B14 | Chat: snelle vragen + eigen vragen (o.a. "asbest", "prijs", onzinvraag) | Vaste antwoorden zoals in A11; onbekend → "Dat kan Luc persoonlijk beoordelen."; label "Demo-assistent, geen live AI" zichtbaar |
| B15 | `prefers-reduced-motion: reduce` aanzetten (devtools rendering) | Geen merkbare animaties |
| B16 | Schermlezer (NVDA/VoiceOver) kort steekproeven: skiplink, foutmeldingen, fotostatus, chat | Labels en fouten worden aangekondigd gekoppeld aan de velden; chat-log wordt voorgelezen (aria-live) |
| B17 | `privacy.html` bereiken via link in formulier/FAQ/footer | Pagina laadt volledig met dezelfde styling |

## C. Beperkingen van de automatische tests

- A11–A12 testen zuivere functies buiten de DOM-context; de DOM-gekoppelde flows (dialoog, previews) zijn niet automatisch uitvoerbaar in deze omgeving en vallen onder B.
- Contrast is rekenkundig gecontroleerd (A14), niet met een volledige WCAG 2.2 AA-audittool; er wordt geen certificeringsclaim gemaakt.
- Geen PageSpeed-meting uitgevoerd; er wordt geen PageSpeed-score geclaimd.
