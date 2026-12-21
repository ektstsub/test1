# Front-end ricette

Applicazione Angular separata dal back-end. Richiede Node.js 24 e npm 11. Installare con `npm ci` in questa cartella e avviare con `npm start`; il server di sviluppo inoltra `/api` al back-end su `127.0.0.1:8080`. Configurazione e avvio del back-end sono descritti in `../backend/README.md`.

L'indice è `/` e le ricette si aprono a `/ricette/:id`. Per la distribuzione, esporre API e contenuti statici sulla stessa origine HTTPS e configurare il server statico con fallback a `index.html` per i percorsi Angular; non applicare il fallback alle richieste `/api`.

L'accesso amministrativo e la gestione delle ricette sono nell'indice. Le credenziali sono configurate nel back-end; l'applicazione non le conserva nel browser storage.

Da radice, `bash scripts/verify-frontend-public.sh` e `bash scripts/verify-frontend-admin.sh` eseguono build e test in una copia temporanea, con dipendenze già installate.

Per la verifica integrata, installare le dipendenze con `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci`, quindi eseguire dalla radice `mise exec -- bash scripts/verify-e2e.sh`. Il test usa Chromium già disponibile in `/usr/lib/chromium/chromium`, avvia entrambe le applicazioni su porte locali, usa credenziali fittizie e un database temporaneo, e arresta i processi al termine.

## Controllo manuale con lettore di schermo

Con NVDA e Firefox, o VoiceOver e Safari, avviare separatamente le applicazioni come sopra. Navigare con Tab e verificare che link, pulsanti e campi siano annunciati con nome e stato; aprire la gestione, inviare una ricetta vuota e verificare l'annuncio degli errori e l'associazione ai rispettivi campi. Verificare anche l'annuncio degli errori di accesso e caricamento. I controlli automatici non sostituiscono questa verifica, che richiede un lettore di schermo disponibile sulla postazione.
