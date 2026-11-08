/* ============================================================
   config.example.js — voorbeeldconfiguratie (alleen public)
   ------------------------------------------------------------
   DOEL: tonen hoe een toekomstige productieversie haar
   publieke instellingen leest. In deze demo wordt er NIETS
   verzonden: app.js bevat geen enkele netwerkcode en negeert
   de eindpunten hieronder. Het toekomstige serverontwerp
   staat in integration-plan.md.

   REGELS:
   - Hier komen uitsluitend publieke waarden. NOOIT secrets,
     API-keys of wachtwoorden in clientconfiguratie.
   - AI-keys (bv. voor een server-side assistent) horen uitsluitend
     in server-side environment variables.
   - DEMO_MODE blijft true zolang er geen goedgekeurde,
     beveiligde backend bestaat. Zelfs met DEMO_MODE=false
     blijft deze democode lokaal: er is geen verzendpad.
   ============================================================ */
window.ANSLOOS_DEMO_CONFIG = {
  /* Demo-vlag: true = alle verwerking is lokaal en in-memory. */
  DEMO_MODE: true,

  /* Toekomstige eindpunten — uitgeschakeld (lege string = geen endpoint).
     In productie een door de serverbeheerder vastgelegde URL, bv.:
     offerte: "https://<goedgekeurd-domein>/api/offerte"                */
  endpoints: {
    offerte: ""
  },

  /* Publieke contactweergave (geen verwerking, enkel weergave). */
  contact: {
    telefoon: "015 27 25 68",
    mobiel: "0484 77 66 42",
    email: "info@verbouwingswerkenansloos.be"
  }
};
