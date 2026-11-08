# Ansloos conceptdemo — verbouwingswerkenansloos.be

Conceptdemo voor **Luc Ansloos** (breek- en ruwbouwwerken, Mechelen), gemaakt als verkoopdemo voor BenBuilds Solutions / OyOy.oNLine. De demo toont hoe bezoekers eenvoudig een **bruikbare offerteaanvraag met foto's** kunnen voorbereiden. Het is **geen** officiële website: niets wordt verzonden, er is geen automatische definitieve offerte, en elke aanvraag wordt in productie persoonlijk door Luc beoordeeld.

> **Conceptdemo — gegevens worden niet verzonden.** Staat bovenaan elke pagina en bij de verzendknop. Robots: `noindex, nofollow`.

## Lokaal starten

```bash
cd ansloos-demo
python3 -m http.server 8080
# open http://localhost:8080
```

Werkt ook door `index.html` rechtstreeks in een moderne browser te openen (dubbelklik). Aanbevolen: via de lokale server, zodat beide pagina's en assets netjes laden.

## Bestanden

| Bestand | Doel |
| --- | --- |
| `index.html` | Homepage met hero, diensten, werkwijze, projecten, offertemodule, FAQ, contact, chat-assistent |
| `privacy.html` | Concept-privacytekst met placeholders en verificatiepunten |
| `styles.css` | Volledige stylesheet, gescope onder `.ansloos-demo` |
| `app.js` | Formuliervalidatie, fotopreviews, demo-bevestiging, lokale chat-assistent |
| `config.example.js` | Voorbeeldconfiguratie: `DEMO_MODE=true`, lege/uitgeschakelde endpoints, alleen publieke waarden |
| `assets/*.svg` | Eigen, neutrale SVG-placeholders (hero + 3 projecten + favicon) |
| `integration-plan.md` | Toekomstig serverontwerp (multipart POST, n8n, security) — uitsluitend ontwerp |
| `tests.md` | Uitgevoerde en handmatige tests |

## Wat de demo aantoont

1. **Hero** — “Breekwerken en ruwbouw in Mechelen” met CTA “Bereid uw offerteaanvraag voor” en belknop `tel:+32484776642`.
2. **Diensten** — breek-/afbraakwerken en ruwbouwwerken met de bevestigde deelactiviteiten.
3. **Werkwijze** — aanvraag → persoonlijke beoordeling → plaatsbezoek indien nodig → persoonlijke offerte. Geen beloofde reactietermijn.
4. **Projecten** — expliciete placeholders `[PROJECTFOTO]`, `[LOCATIE]`, `[OMSCHRIJVING]`; afbeeldingen zijn duidelijk gemarkeerde demonstratiebeelden. Voor/na-slider is bewust weggelaten tot er goedgekeurde echte foto's zijn.
5. **Offertemodule** — dienst, postcode/gemeente, korte omschrijving, gewenste periode (geen boeking), optioneel budget, naam, e-mail, optioneel telefoon, foto's. Foto's: max. 5, JPEG/PNG/WebP, max. 5 MB per bestand, previews met verwijderknop, concrete foutmeldingen, geen SVG. Geen verplicht volledig adres, geen marketingtoestemming.
6. **Chat-assistent** — lokaal, vaste antwoorden over diensten, locatie, aanvraagproces en contact. Label “Demo-assistent, geen live AI”. Onbekende vraag: “Dat kan Luc persoonlijk beoordelen.” Geen prijsindicaties, geen constructie-/sloop-/asbest-/veiligheidsadvies.
7. **Mobiel** — vaste CTA-balk onderaan (deept naar offertemodule + bellen) die geen inhoud bedekt.

## Technische uitgangspunten

- Statische HTML/CSS/vanilla JS, geen framework, geen buildstap. `lang="nl-BE"`, semantische structuur, één H1.
- Toegankelijkheid: skiplink, zichtbare focus, toetsenbordbediening (nav, formulier, dialogen via native `<dialog>`), labels + foutmeldingen gekoppeld via `aria-describedby`, `aria-invalid`, `role="alert"`/`aria-live` voor fotofouten en -status, `prefers-reduced-motion`, `prefers-contrast`. Doel: WCAG 2.2 AA — **geen certificeringsclaim**.
- Privacy by design: alleen in-memory verwerking, geen `localStorage` met persoonsgegevens, geen cookies, geen analytics, geen CDN/remote fonts/externe embeds/tracking. Object-URL's worden opgeruimd (verwijderen + `pagehide`). Refresh wist alle invoer. Geen netwerkverzoeken naar het bedrijf, geen `mailto:`-submit (de gewone contactlinks zijn wel klikbaar).
- Performance: hero-afbeelding niet lazy, secties onder de vouw wel (`loading="lazy"`), afmetingen gezet. Eigen CSS+JS samen ruim onder 100 kB ongecomprimeerd; assets totaal ruim onder 500 kB. Geen PageSpeed-garantie.

## Demo-beperkingen (bewust)

- “Aanvraag simuleren” toont louter een lokaal overzicht en een voorbeeldbevestiging “Demo: niets verstuurd”.
- De chat is geen AI en leert niets; antwoorden zijn hard gecodeerd.
- Geen echte verzending, geen e-mail, geen opslag, geen server.

## Te bevestigen vóór productie

| Gegeven | Status |
| --- | --- |
| Ondernemingsnummer | De huidige site toont **twee verschillende ondernemingsnummers** — geen van beide gebruiken; enkel `[ONDERNEMINGSNUMMER BEVESTIGEN]` invullen na bevestiging door Luc |
| Werkgebied buiten Mechelen | `[WERKGEBIED BEVESTIGEN]` |
| “Meer dan 40 jaar ervaring” | Door de site vermeld, maar **herbevestiging nodig vóór publicatie** |
| Reactietermijn, tarieven, garanties, beschikbaarheid | Niet bevestigd — niet vermelden |
| Reviews | Geen geverifieerde reviews — niet plaatsen of verzinnen |
| Openingsuren | Niet bevestigd |
| WhatsApp | Geen account bekend — niet aanbieden |
| Projectfoto's | Geen foto's van de huidige site zonder bevestigde toestemming; eigen materiaal leveren |
| Privacy-placeholders | `[VERWERKINGSVERANTWOORDELIJKE]`, `[BEWAARTERMIJN]`, `[HOSTING]`, `[VERWERKERS]` |
| Canonical/SEO | `noindex` laten staan tot goedkeuring; productie-canonical pas daarna |

## WordPress-migratieplan

De productiesite draait WordPress met Hello Elementor en Elementor Pro. Deze demo is **niet** bedoeld om als geplakt HTML-blok te landen: dat is niet automatisch volledig bewerkbaar. Aanpak:

1. **Secties als native Elementor-containers**: hero, diensten, werkwijze, projecten, FAQ en contact worden elk een Elementor-container met gewone widgets (heading, text, icon-list, image, counter-stappen). Zo blijven teksten en projecten bewerkbaar via de Elementor-editor — geen hardcoded HTML per sectie.
2. **Projecten als herbruikbare structuur**: per project een container met afbeelding + tekstvelden, eventueel met een Custom Post Type “Project” (via een plugin) en een loop-widget, zodat Luc's team projecten kan aanmaken zonder layout aan te raken.
3. **Offertemodule**: het formulier herschrijven met de Elementor Pro Form-widget **of** een aparte plugin met eigen blok. Alle serverfuncties (uploadvalidatie, opslag, mail, beveiliging) horen in een **aparte, beheerde plugin/backend** — nooit in theme-code. Zie `integration-plan.md`.
4. **Stijl als Elementor-global styles / site settings**: kleuren en lettertypen als global variables registreren, niet als losse CSS per widget. De CSS uit deze demo dient als blauwdruk.
5. **Toegankelijkheid en SEO behouden**: bij herbouw de semantiek (één H1, landmarks, aria-koppelingen) en `alt`-teksten handhaven; Rank Math-configuratie alleen na goedkeuring wijzigen; `noindex` pas verwijderen na definitieve goedkeuring.
6. **Vaste volgorde voor productie-aanpassingen**: (1) volledige backup, (2) staging-omgeving, (3) aanpassingen op staging, (4) testen, (5) pas daarna — en alleen na **expliciete toestemming** — aanpassen aan de live site.

## Tests

Zie `tests.md` voor uitgevoerde statische controles (syntax, links, formaat, externe verzoeken) en het handmatige testplan voor de browser.
