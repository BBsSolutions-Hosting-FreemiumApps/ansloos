/* ============================================================
   Ansloos conceptdemo — app.js
   Uitsluitend lokale, in-memory werking.
   Bevat GEEN enkele netwerkcode: geen fetch/XHR/sendBeacon.
   config.example.js eindpunten worden bewust genegeerd; het
   toekomstige serverontwerp staat in integration-plan.md.
   ============================================================ */
(function () {
  'use strict';

  var CONFIG = window.ANSLOOS_DEMO_CONFIG || {};
  // DEMO_MODE is altijd true in deze demo; er bestaat geen verzendpad.
  var DEMO_MODE = CONFIG.DEMO_MODE !== false;

  /* ---------- Hulpfuncties ---------- */

  function $(sel, scope) { return (scope || document).querySelector(sel); }
  function $all(sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); }

  function ondersteuntDialog() {
    return typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function';
  }

  var laatsteOpener = null;

  function openDialoog(dialoog, opener) {
    laatsteOpener = opener || document.activeElement;
    if (ondersteuntDialog()) {
      dialoog.showModal();
    } else {
      dialoog.setAttribute('open', '');
    }
  }

  function sluitDialoog(dialoog) {
    if (dialoog.open === undefined && !dialoog.hasAttribute('open')) return;
    if (ondersteuntDialog()) { dialoog.close(); } else { dialoog.removeAttribute('open'); }
  }

  function bindDialoog(dialoog, openKnop, sluitKnop) {
    if (openKnop) {
      openKnop.addEventListener('click', function () { openDialoog(dialoog, openKnop); });
    }
    if (sluitKnop) {
      sluitKnop.addEventListener('click', function () { sluitDialoog(dialoog); });
    }
    dialoog.addEventListener('close', function () {
      if (laatsteOpener && typeof laatsteOpener.focus === 'function') { laatsteOpener.focus(); }
    });
    // Fallback (geen native dialog): Esc en focus-terug ook afhandelen
    if (!ondersteuntDialog()) {
      dialoog.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { sluitDialoog(dialoog); }
      });
    }
  }

  /* ---------- Navigatie ---------- */

  var navToggle = $('.nav-toggle');
  var siteNav = $('#site-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var open = siteNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    siteNav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        siteNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Offertemodule ---------- */

  var MAX_FOTOS = 5;
  var MAX_BYTES = 5 * 1024 * 1024; // 5 MB per bestand
  var TOEGESTANE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  var GEEN_NETWERK = 'Demo: niets verstuurd.';

  var fotos = []; // in-memory: {id, bestand, url}
  var volgendId = 1;

  var form = $('#offerte-form');
  var fotoInput = $('#f-fotos');
  var fotoLijst = $('#foto-preview');
  var fotoFouten = $('#err-fotos');

  function formaatGrootte(bytes) {
    if (bytes >= 1024 * 1024) { return (bytes / (1024 * 1024)).toFixed(1).replace('.', ',') + ' MB'; }
    return Math.round(bytes / 1024) + ' kB';
  }

  function toonFotoFouten(berichten) {
    if (!fotoFouten) return;
    fotoFouten.textContent = berichten.length ? berichten.join(' ') : '';
  }

  function verwijderFoto(id) {
    var index = -1;
    for (var i = 0; i < fotos.length; i++) {
      if (fotos[i].id === id) { index = i; break; }
    }
    if (index === -1) return;
    var item = fotos[index];
    if (item.url && window.URL && URL.revokeObjectURL) { URL.revokeObjectURL(item.url); }
    fotos.splice(index, 1);
    var li = fotoLijst && fotoLijst.querySelector('[data-id="' + id + '"]');
    if (li) { fotoLijst.removeChild(li); }
    updateFotoStatus();
  }

  function voegPreviewToe(item) {
    if (!fotoLijst) return;
    var li = document.createElement('li');
    li.className = 'foto-item';
    li.setAttribute('data-id', String(item.id));

    var img = document.createElement('img');
    img.src = item.url;
    img.alt = 'Voorbeeldweergave van geselecteerde foto ' + item.bestand.name;
    img.width = 56;
    img.height = 56;

    var meta = document.createElement('span');
    meta.className = 'foto-meta';
    var naam = document.createElement('span');
    naam.className = 'foto-naam';
    naam.textContent = item.bestand.name;
    var groot = document.createElement('span');
    groot.textContent = formaatGrootte(item.bestand.size);
    meta.appendChild(naam);
    meta.appendChild(groot);

    var knop = document.createElement('button');
    knop.type = 'button';
    knop.className = 'foto-verwijder';
    knop.textContent = 'Verwijderen';
    knop.setAttribute('aria-label', 'Verwijder foto ' + item.bestand.name);
    knop.addEventListener('click', function () { verwijderFoto(item.id); });

    li.appendChild(img);
    li.appendChild(meta);
    li.appendChild(knop);
    fotoLijst.appendChild(li);
  }

  function updateFotoStatus() {
    var statusEl = $('#fotos-status');
    if (statusEl) { statusEl.textContent = fotos.length + ' van maximaal ' + MAX_FOTOS + ' foto(s) geselecteerd.'; }
  }

  function verwerkNieuweBestanden(bestanden) {
    var fouten = [];
    for (var i = 0; i < bestanden.length; i++) {
      var bestand = bestanden[i];
      var naam = bestand.name || 'bestand';

      if (fotos.length >= MAX_FOTOS) {
        fouten.push('Maximaal ' + MAX_FOTOS + " foto's: '" + naam + "' is niet toegevoegd. Verwijder eerst een foto.");
        continue;
      }
      var isSvg = /\.svg$/i.test(naam) || bestand.type === 'image/svg+xml';
      if (isSvg || TOEGESTANE_TYPES.indexOf(bestand.type) === -1) {
        fouten.push("'" + naam + "' is niet toegestaan. Gebruik JPEG, PNG of WebP.");
        continue;
      }
      if (bestand.size > MAX_BYTES) {
        fouten.push("'" + naam + "' is te groot (" + formaatGrootte(bestand.size) + "). Maximaal 5 MB per bestand.");
        continue;
      }
      if (bestand.size === 0) {
        fouten.push("'" + naam + "' is leeg en wordt overgeslagen.");
        continue;
      }

      var url = window.URL && URL.createObjectURL ? URL.createObjectURL(bestand) : '';
      var item = { id: volgendId++, bestand: bestand, url: url };
      fotos.push(item);
      voegPreviewToe(item);
    }
    toonFotoFouten(fouten);
    updateFotoStatus();
  }

  if (fotoInput) {
    fotoInput.addEventListener('change', function () {
      var gekozen = Array.prototype.slice.call(fotoInput.files || []);
      fotoInput.value = ''; // herselectie van hetzelfde bestand mogelijk maken
      verwerkNieuweBestanden(gekozen);
    });
  }

  // Object-URL's opruimen bij het verlaten van de pagina
  window.addEventListener('pagehide', function () {
    fotos.forEach(function (item) {
      if (item.url && window.URL && URL.revokeObjectURL) { URL.revokeObjectURL(item.url); }
    });
  });

  /* ----- Veldvalidatie ----- */

  function zetFout(invoer, foutEl, bericht) {
    if (foutEl) {
      foutEl.textContent = bericht || '';
      foutEl.hidden = !bericht;
    }
    if (invoer) {
      if (bericht) { invoer.setAttribute('aria-invalid', 'true'); }
      else { invoer.removeAttribute('aria-invalid'); }
    }
  }

  function valideerTekstvelden() {
    var eersteFoutInvoer = null;
    var resultaat = {
      dienst: '', gemeente: '', omschrijving: '', periode: '', budget: '',
      naam: '', email: '', telefoon: ''
    };

    function markeerFout(invoer, foutId, bericht) {
      var foutEl = document.getElementById(foutId);
      zetFout(invoer, foutEl, bericht);
      if (bericht && !eersteFoutInvoer) { eersteFoutInvoer = invoer; }
    }

    // Dienst (radio)
    var dienstKeuze = form.querySelector('input[name="dienst"]:checked');
    var dienstLabels = { breek: 'Breek- en afbraakwerken', ruwbouw: 'Ruwbouwwerken', combinatie: 'Combinatie of iets anders' };
    if (!dienstKeuze) {
      markeerFout(form.querySelector('input[name="dienst"]'), 'err-dienst', 'Kies welk werk u nodig heeft.');
    } else {
      resultaat.dienst = dienstLabels[dienstKeuze.value] || dienstKeuze.value;
      markeerFout(null, 'err-dienst', '');
    }

    // Gemeente
    var gemeente = $('#f-gemeente');
    var gemeenteWaarde = gemeente.value.trim();
    if (!gemeenteWaarde) {
      markeerFout(gemeente, 'err-gemeente', 'Vul de postcode of gemeente van uw werf in.');
    } else {
      resultaat.gemeente = gemeenteWaarde;
      markeerFout(gemeente, 'err-gemeente', '');
    }

    // Omschrijving
    var omschrijving = $('#f-omschrijving');
    var omschrijvingWaarde = omschrijving.value.trim();
    if (omschrijvingWaarde.length < 10) {
      markeerFout(omschrijving, 'err-omschrijving', 'Geef een korte omschrijving van minstens 10 tekens.');
    } else {
      resultaat.omschrijving = omschrijvingWaarde;
      markeerFout(omschrijving, 'err-omschrijving', '');
    }

    // Periode (optioneel)
    var periode = $('#f-periode');
    var periodeLabels = {
      'zo-snel-mogelijk': 'Zo snel mogelijk',
      '1-3-maanden': 'Binnen 1 tot 3 maanden',
      '3-6-maanden': 'Binnen 3 tot 6 maanden',
      'later': 'Later dan 6 maanden'
    };
    resultaat.periode = periodeLabels[periode.value] || 'Geen voorkeur opgegeven';

    // Budget (optioneel)
    var budget = $('#f-budget');
    resultaat.budget = budget.value.trim() || 'Niet opgegeven';

    // Naam
    var naam = $('#f-naam');
    var naamWaarde = naam.value.trim();
    if (!naamWaarde) {
      markeerFout(naam, 'err-naam', 'Vul uw naam in.');
    } else {
      resultaat.naam = naamWaarde;
      markeerFout(naam, 'err-naam', '');
    }

    // E-mail
    var email = $('#f-email');
    var emailWaarde = email.value.trim();
    var emailPatroon = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailWaarde) {
      markeerFout(email, 'err-email', 'Vul uw e-mailadres in, zodat Luc uw aanvraag kan beantwoorden.');
    } else if (!emailPatroon.test(emailWaarde)) {
      markeerFout(email, 'err-email', 'Vul een geldig e-mailadres in, bv. naam@voorbeeld.be.');
    } else {
      resultaat.email = emailWaarde;
      markeerFout(email, 'err-email', '');
    }

    // Telefoon (optioneel)
    resultaat.telefoon = $('#f-telefoon').value.trim() || 'Niet opgegeven';

    resultaat.geldig = !eersteFoutInvoer;
    resultaat.eersteFout = eersteFoutInvoer;
    return resultaat;
  }

  // Fouten live wissen zodra de gebruiker iets corrigeert
  ['f-gemeente', 'f-omschrijving', 'f-naam', 'f-email'].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', function () {
      var foutId = 'err-' + id.replace('f-', '');
      var foutEl = document.getElementById(foutId);
      if (foutEl && foutEl.textContent) { zetFout(el, foutEl, ''); }
    });
  });

  // Dienstfout wissen zodra een keuze gemaakt wordt
  $all('input[name="dienst"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
      var foutEl = document.getElementById('err-dienst');
      if (foutEl && foutEl.textContent) {
        foutEl.textContent = '';
        foutEl.hidden = true;
        radio.removeAttribute('aria-invalid');
      }
    });
  });

  /* ----- Simulatie (geen verzending) ----- */

  var bevestigDialoog = $('#bevestig-dialog');
  var bevestigLijst = $('#bevestig-lijst');

  function vulBevestiging(data) {
    if (!bevestigLijst) return;
    bevestigLijst.textContent = '';
    var rijen = [
      ['Dienst', data.dienst],
      ['Postcode of gemeente', data.gemeente],
      ['Omschrijving', data.omschrijving],
      ['Gewenste periode', data.periode],
      ['Indicatief budget', data.budget],
      ['Naam', data.naam],
      ['E-mail', data.email],
      ['Telefoon', data.telefoon],
      ["Foto's", fotos.length ? fotos.map(function (f) { return f.bestand.name; }).join(', ') : 'Geen foto\u2019s toegevoegd']
    ];
    rijen.forEach(function (rij) {
      var dt = document.createElement('dt');
      dt.textContent = rij[0];
      var dd = document.createElement('dd');
      dd.textContent = rij[1];
      bevestigLijst.appendChild(dt);
      bevestigLijst.appendChild(dd);
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault(); // nooit daadwerkelijk verzenden
      var data = valideerTekstvelden();
      if (!data.geldig) {
        if (data.eersteFout) { data.eersteFout.focus(); }
        return;
      }
      vulBevestiging(data);
      if (bevestigDialoog) {
        openDialoog(bevestigDialoog, form.querySelector('[type="submit"]'));
        var sluitKnop = $('#bevestig-sluit');
        if (sluitKnop) { sluitKnop.focus(); }
      }
    });
  }

  if (bevestigDialoog) {
    bindDialoog(bevestigDialoog, null, $('#bevestig-sluit'));
  }

  /* ---------- Chat-assistent (lokaal, vaste antwoorden) ---------- */

  var chatLauncher = $('#chat-launcher');
  var chatDialoog = $('#chat-dialog');
  var chatLog = $('#chat-log');
  var chatForm = $('#chat-form');
  var chatInput = $('#chat-input');

  var ANTWOORDEN = {
    begroeting: 'Hallo! Ik ben de demo-assistent van deze conceptpagina. Ik geef vaste antwoorden over de diensten, het aanvraagproces en het contact van Luc Ansloos. Ik ben geen live AI en geef geen technisch advies.',
    diensten: 'Luc Ansloos voert breek- en afbraakwerken uit (muren en plafonds uitbreken, vloerbekleding verwijderen) en ruwbouwwerken (funderingen, metselwerk, bekisting, cementering, vloeren, isolatie en bijgebouwen).',
    werkgebied: 'Mechelen is de thuisbasis van Luc. Het exacte werkgebied buiten Mechelen is in deze conceptdemo nog niet bevestigd: [WERKGEBIED BEVESTIGEN]. U kan uw werf altijd aanvragen via de offertemodule — Luc beoordeelt zelf of uw locatie haalbaar is.',
    proces: 'U bereidt uw aanvraag voor met de offertemodule: dienst, locatie, korte omschrijving en eventueel foto\u2019s. Luc beoordeelt elke aanvraag persoonlijk, doet indien nodig een plaatsbezoek en maakt daarna een persoonlijke offerte. Er is geen automatische definitieve offerte.',
    contact: 'U bereikt Luc op 015 27 25 68 of mobiel op 0484 77 66 42, per e-mail via info@verbouwingswerkenansloos.be, of per post: Koningin Astridlaan 6, 2800 Mechelen.',
    prijs: 'Deze demo geeft geen prijs- of tariefindicaties: elk werk is anders en Luc beslist geen prijzen zonder beoordeling. Dat kan Luc persoonlijk beoordelen na uw aanvraag.',
    termijn: 'Over een reactietermijn doet deze conceptdemo geen uitspraken — die is niet bevestigd. Dat kan Luc persoonlijk beoordelen zodra uw aanvraag bij hem terechtkomt.',
    technisch: 'Op constructie-, sloop-, asbest- of veiligheidsvragen geeft deze demo bewust geen antwoord. Raadpleeg daarvoor een vakman of architect. Voor de uitvoering van werken kan Luc een aanvraag persoonlijk beoordelen.',
    onbekend: 'Dat kan Luc persoonlijk beoordelen. Voor vragen over diensten, het aanvraagproces of contact kan ik u wel verder helpen.'
  };

  var SNELLE_VRAGEN = {
    'welke-diensten': 'diensten',
    'werkgebied': 'werkgebied',
    'proces': 'proces',
    'contact': 'contact'
  };

  function voegBerichtToe(tekst, afzender) {
    if (!chatLog) return;
    var div = document.createElement('div');
    div.className = 'chat-msg ' + (afzender === 'user' ? 'user' : 'bot');
    div.textContent = tekst;
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function zoekAntwoord(vraag) {
    var v = vraag.toLowerCase();

    var technisch = ['asbest', 'constructie', 'structuur', 'draagmuur', 'draag', 'dragend', 'fundering bereken', 'bereken', 'stabiliteit', 'veiligheid', 'sloopvergunning', 'vergunning', 'sanering'];
    var prijs = ['prijs', 'prijzen', 'tarief', 'tarieven', 'kost', 'kosten', 'hoeveel kost', 'budget', 'uitbestede'];
    var diensten = ['dienst', 'diensten', 'breek', 'afbraak', 'ruwbouw', 'muur', 'plafond', 'vloer', 'metsel', 'bekisting', 'cementering', 'isolatie', 'bijgebouw', 'fundering', 'wat doet', 'wat doet luc'];
    var gebied = ['regio', 'werkgebied', 'mechelen', 'locatie', 'postcode', 'waar', 'omgeving', 'antwerpen', 'leuven', 'brussel'];
    var proces = ['aanvraag', 'offerte', 'proces', 'hoe werkt', 'hoe verloopt', 'plaatsbezoek', 'simulat'];
    var contact = ['contact', 'telefoon', 'bel', 'mail', 'e-mail', 'email', 'adres', 'nummer', 'bellen'];
    var termijn = ['termijn', 'hoe snel', 'hoelang', 'wanneer antwoord', 'reactie', 'beschikbaar', 'wachtlijst', 'openingsuur', 'uren'];

    function treft(woorden) {
      return woorden.some(function (w) { return v.indexOf(w) !== -1; });
    }

    if (treft(technisch)) { return ANTWOORDEN.technisch; }
    if (treft(prijs)) { return ANTWOORDEN.prijs; }
    if (treft(termijn)) { return ANTWOORDEN.termijn; }
    if (treft(contact)) { return ANTWOORDEN.contact; }
    if (treft(proces)) { return ANTWOORDEN.proces; }
    if (treft(gebied)) { return ANTWOORDEN.werkgebied; }
    if (treft(diensten)) { return ANTWOORDEN.diensten; }
    return ANTWOORDEN.onbekend;
  }

  function stelVraag(vraag, afzender) {
    if (!vraag.trim()) return;
    voegBerichtToe(vraag, 'user');
    var antwoord = afzender === 'snel' ? ANTWOORDEN[SNELLE_VRAGEN[vraag]] : zoekAntwoord(vraag);
    voegBerichtToe(antwoord || ANTWOORDEN.onbekend, 'bot');
  }

  if (chatDialoog && chatLauncher) {
    bindDialoog(chatDialoog, chatLauncher, $('.chat-close'));

    chatLauncher.addEventListener('click', function () {
      if (!chatLog.hasChildNodes()) { voegBerichtToe(ANTWOORDEN.begroeting, 'bot'); }
      setTimeout(function () { if (chatInput) { chatInput.focus(); } }, 0);
    });

    if (chatForm) {
      chatForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var waarde = chatInput.value;
        chatInput.value = '';
        stelVraag(waarde, 'tekst');
        chatInput.focus();
      });
    }

    $all('.chat-quick button').forEach(function (knop) {
      knop.addEventListener('click', function () {
        var toets = knop.getAttribute('data-q');
        var label = knop.getAttribute('data-label') || toets;
        voegBerichtToe(label, 'user');
        voegBerichtToe(ANTWOORDEN[SNELLE_VRAGEN[toets]] || ANTWOORDEN.onbekend, 'bot');
      });
    });
  }

  /* ---------- Demo-markering ---------- */
  if (!DEMO_MODE) {
    // Er bestaat geen productiepad: de demo-mode-vlag kan alleen
    // de demomarkering uitschakelen, nooit verzending aanzetten.
    // Zie integration-plan.md voor het toekomstige serverontwerp.
  }
})();
