# Integratieplan — offertemodule (ONTWERP, UITGESCHAKELD)

> **Status: uitsluitend ontwerp.** Niets in deze map wordt geactiveerd, gedeployd of getest tegen een live omgeving. Er zijn geen keys opgeslagen, geen webhooks gepubliceerd, geen uploads mogelijk gemaakt. `config.example.js` bevat geen endpoint; `app.js` bevat geen netwerkcode.

## Doel

De conceptdemo aanvullen met een echte, beveiligde verwerking van offerteaanvragen, inclusief foto-upload, dossiervorming, bevestigingsmail en interne melding. Luc beoordeelt elke aanvraag ook in productie persoonlijk: de flow eindigt bij een bevestiging van ontvangst, **nooit** bij een automatische definitieve offerte.

## 1. Endpoint: `POST /api/offerte`

Multipart/form-data, UTF-8. Velden (server valideert alles opnieuw — clientvalidatie is nooit een beveiliging):

| Veld | Type | Verplicht | Opmerkingen |
| --- | --- | --- | --- |
| `dienst` | string (enum) | ja | `breek` \| `ruwbouw` \| `combinatie` |
| `gemeente` | string, max 120 | ja | postcode of gemeente |
| `omschrijving` | string, max 5000 | ja | min 10 tekens |
| `periode` | string (enum), optioneel | nee | indicatie, geen boeking |
| `budget` | string, max 40 | nee | indicatief, niet prijsbepalend |
| `naam` | string, max 120 | ja | — |
| `email` | string, max 254 | ja | RFC-achtige validatie + normalisatie |
| `telefoon` | string, max 40 | nee | — |
| `fotos[0..4]` | bestanden | nee | max. 5 bestanden, elk max. 5 MB, MIME `image/jpeg` \| `image/png` \| `image/webp` |
| `idempotentieSleutel` | string (UUIDv4) | ja | gegenereerd door de client per poging |

### Respons

| Situatie | Status | Body (JSON) |
| --- | --- | --- |
| Aanvaard | `201` | `{ "dossierId": "…" , "status": "ontvangen" }` |
| Validatiefout | `400` | `{ "foutcode": "VALIDATIEFOUT", "velden": { "email": "ONGELDIG_FORMAAT", … } }` |
| Bestand te groot | `413` | `{ "foutcode": "BESTAND_TE_GROOT", "veld": "fotos[2]" }` |
| Type niet toegestaan | `415` | `{ "foutcode": "TYPE_NIET_TOEGESTAAN", "veld": "fotos[1]" }` |
| Signatuur klopt niet met extensie | `422` | `{ "foutcode": "SIGNATUUR_ONGELDIG", "veld": "fotos[0]" }` |
| Te veel aanvragen | `429` | `{ "foutcode": "TEMPO_LIMIET", "opnieuwProberenNa": "<ISO-8601>" }` |
| Serverfout | `500` | `{ "foutcode": "INTERNE_FOUT" }` — generiek, geen detaillek |

Clientgedrag bij fouten: veldfouten tonen aan het bijhorende veld (zelfde foutkoppeling als in de demo), andere fouten als neutrale melding bovenaan het formulier. Bij `429` de gesuggereerde wachttijd tonen.

## 2. Server-side beveiliging (verplicht)

- **Bestandssignatuur (magic bytes)** controleren, niet alleen MIME/extension: JPEG (`FF D8 FF`), PNG (`89 50 4E 47`), WebP (`RIFF…WEBP`). Gewijzigde/verkeerde extensies weigeren (`422`).
- **Omvang** opnieuw controleren (requestlimiet + per bestand ≤ 5 MB, totale requestlimiet bv. 30 MB).
- **Malwarecontrole** op elke upload (bv. ClamAV) vóór opslag; besmette bestanden afwijzen en loggen (zonder de uploader details te geven).
- **EXIF-verwijdering** bij opslag (strippen van GPS, camera-, en persoonsinformatie); server hercodeert de afbeelding naar een nieuw bestand i.p.v. het origineel te bewaren.
- **Rate limiting** per IP + per e-mail (bv. 5 aanvragen/uur), met `429` en retry-hint.
- **Toegangsbeheer**: endpoint alleen via HTTPS; uploads nooit publiek leesbaar — private opslag met ondertekende, verloopbare URL's voor intern gebruik; dossiers alleen toegankelijk voor beheerders.
- **Bewaartermijnen**: automatisch verwijderen/anonimiseren na `[BEWAARTERMIJN]` (te bevestigen), met log van verwijderingen; aparte termijn voor facturatiegegevens indien wettelijk vereist.
- **Idempotentie**: `idempotentieSleutel` opslaan (hash) met het dossier; herhaalde identieke posts binnen bv. 24 u geven dezelfde `dossierId` zonder dubbele mails.
- **E-mailverificatie van de afzender** (double opt-in op de opgegeven mailbox) om valse aanvragen tegen te houden.
- **AI-koppeling (optioneel, later)**: eventuele AI-modellen (bv. voor labeling van foto's) uitsluitend server-side aanroepen; **API-keys enkel in server-side environment variables**, nooit in clientcode, config.js of repository.
- **Logging**: structured logs zonder persoonsgegevens (geen namen/e-mails in logs), met fraudewaarschuwingen bij misbruikpatronen.

## 3. n8n-flow (ontwerp)

Alle nodes server-side; **geen publieke n8n-webhook** — het endpoint proxied/gebruikt n8n intern (of n8n haalt werk op via een beveiligde wachtrij), altijd met authenticatie.

```
Webhook (intern, auth)               n8n
      │
      ▼
[Server] validatie + signatuur + malware + EXIF-strip
      │
      ▼
1. Private foto-opslag        → object store (privé, ondertekende URL's, bewaartermijn)
      │
      ▼
2. Dossier aanmaken           → database: aanvraaggegevens + fotoreferenties + status "ontvangen"
      │
      ▼
3. Bevestigingsmail aan klant → "Uw aanvraag is ontvangen. Luc beoordeelt ze persoonlijk."
      │                        (geen offerte-belofte, geen termijn indien niet bevestigd)
      ▼
4. Interne melding            → mail/bericht naar Luc/afsprakenkanaal met dossierlink
      │
      ▼
5. (Handmatig, door Luc)      → beoordeling → plaatsbezoek indien nodig → persoonlijke offerte
```

## 4. Uitrolvolgorde (alleen na expliciete toestemming)

1. Backup en staging; productie blijft onaangeroerd tot goedkeuring.
2. Plugin/backend bouwen (aparte beheerde plugin, geen theme-code) met bovenstaande controles.
3. Endpoint in staging; securitytests (upload randgevallen, rate limiting, idempotentie).
4. Privacytekst definitief maken (placeholders ingevuld, bewaartermijn bevestigd) en verwerkersovereenkomsten afsluiten ([HOSTING], [VERWERKERS]).
5. Eerst daarna de clientmodule in productie activeren (endpoint in de plugin-frontend via nonce/geauthenticeerde route); analytics/embeds pas na opt-in-mechanisme (opt-in/weigeren/intrekken).
6. Ondernemingsnummer, werkgebied, ervaringsclaim en overige geverifieerde gegevens plaatsen; `noindex` verwijderen en canonical activeren.

## 5. Wat expliciet NIET mag

- Geen automatische definitieve offertes of prijsindicaties zonder goedgekeurde prijslijst.
- Geen publieke webhook-URL's of onbeveiligde uploads.
- Geen AI-keys, secrets of credentials in clientcode.
- Geen persoonsgegevens in logs, analytics of publieke opslag.
- Geen activering zonder backup, staging en expliciete schriftelijke toestemming.
