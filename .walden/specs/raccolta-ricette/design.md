---
walden_schema_version: v1alpha1
status: approved
approved_at: 2026-12-21T08:58:33Z
last_modified: 2026-12-21T08:58:33Z
approved_fingerprint: sha256:cb9a56d124f0cdca347e362ad7aed1c14ac200f8b087fd3ecca9aa6beab98461
source_requirements_approved_at: 2026-12-21T08:57:08Z
source_requirements_fingerprint: sha256:06074a70ee2e27479f394b5413eee65eb0abc6a29cd39be3dbdf5af1dcd5eed9
---

# Design: raccolta di ricette

## Architecture

<!-- assumed: installazione iniziale a singola istanza, con storage locale persistente -->

- `backend/`: applicazione Spring Boot indipendente, con API HTTP JSON, Spring Security, validazione, accesso ai dati e database H2 su file.
- `frontend/`: applicazione Angular indipendente, con router, client HTTP e interfaccia in italiano.
- In sviluppo il server Angular inoltra `/api` al back-end; in distribuzione un reverse proxy espone front-end e API sulla stessa origine. Le applicazioni restano distinte e avviabili separatamente.
- Il router Angular prevede l'indice `/` e il dettaglio `/ricette/:id`; il server del front-end deve servire l'applicazione anche per il caricamento diretto degli indirizzi di dettaglio. Accesso e gestione sono pannelli nell'indice, non nuove pagine.
- Le versioni compatibili dei toolchain e delle dipendenze saranno fissate nei rispettivi manifesti durante l'implementazione; Java, Node.js, Maven e npm saranno documentati insieme ai comandi di avvio.

## Options Considered

### A — API Spring Boot, Angular e H2 su file

Soluzione scelta: separazione esplicita, persistenza dopo riavvio e avvio locale semplice senza un server database aggiuntivo. Il file del database deve risiedere su un volume persistente.

### B — API Spring Boot, Angular e PostgreSQL

Alternativa più adatta a distribuzioni con più istanze o a un database gestito, ma introduce un servizio esterno e configurazione aggiuntiva non necessari per l'ambito attuale. La migrazione resta possibile attraverso il repository JPA.

## Simplicity And Elegance Review

- Una sola entità ricetta, un repository e un controller evitano livelli e servizi senza responsabilità distinte.
- I due componenti Angular di pagina condividono i tipi e il client API; il modulo di gestione riutilizza il modello del dettaglio.
- Nessun sistema di registrazione, ruoli multipli, contenuti multimediali o infrastruttura distribuita è introdotto anticipatamente.

## Components And Interfaces

### API ricette

- `GET /api/recipes` restituisce un array JSON di oggetti ricetta; `GET /api/recipes/{id}` restituisce un oggetto o `404`.
- `POST /api/recipes` crea una ricetta e restituisce `201` con il risultato; `PUT /api/recipes/{id}` sostituisce i campi modificabili e restituisce la ricetta aggiornata oppure `404`.
- Le letture sono pubbliche. Scritture accessibili solo all'amministratore autenticato e protette da CSRF; corpo non valido produce `400` con indicazioni sui campi, senza modifiche persistite.
- Il back-end valida i campi non vuoti anche per richieste dirette alle API. Input e output sono oggetti JSON separati dall'entità di persistenza.

### Accesso amministrativo

<!-- assumed: un amministratore configurato dal gestore dell'installazione, senza registrazione -->

- Spring Security gestisce una sessione server-side. `POST /api/auth/login` riceve credenziali come form-urlencoded; `GET /api/auth/session` restituisce lo stato autenticato; `POST /api/auth/logout` invalida la sessione. Risposte di autenticazione e autorizzazione non effettuano redirect HTML: `401` per credenziali assenti o errate, `403` per richieste vietate o CSRF non valido.
- `GET /api/auth/csrf` fornisce al client il token CSRF della sessione; Angular lo invia nell'header indicato dal back-end per tutte le richieste che modificano lo stato, inclusi accesso e disconnessione. Il client recupera un nuovo token dopo autenticazione e disconnessione.
- Nome dell'amministratore e hash della password vengono forniti mediante configurazione esterna; nessun segreto o credenziale predefinita nel repository. L'avvio segnala configurazione mancante o non valida; l'hash viene verificato con il password encoder standard di Spring Security.
- Cookie di sessione `HttpOnly`, `SameSite=Lax` e `Secure` quando si usa HTTPS; HTTPS è richiesto fuori dallo sviluppo locale. Non salvare credenziali o token di sessione nel browser storage.

### Front-end

- Il componente indice mostra caricamento, elenco, raccolta vuota o errore come stati distinti; collega ogni ricetta al dettaglio.
- Il componente dettaglio usa un unico template nell'ordine nome, categoria, ingredienti, procedimento e offre il ritorno all'indice. Distingue `404` da errori di rete o del server.
- I pannelli di accesso e di gestione espongono campi etichettati e azioni da tastiera; il modulo di modifica si inizializza dai dati della ricetta selezionata. I messaggi di errore sono associati ai campi e annunciati ai lettori di schermo.
- Dopo il salvataggio confermato il client aggiorna l'indice; in caso di errore conserva i dati inseriti e mostra il problema. All'avvio verifica lo stato della sessione; la disconnessione aggiorna l'interfaccia soltanto dopo conferma del server.

## Data Models

Una ricetta ha `id` generato e stabile, `name`, `category`, `ingredients` e `instructions`: i quattro campi sono testo non vuoto. Ingredienti e procedimento sono testo multilinea, mostrato rispettando gli a capo; non si introducono quantità o categorie strutturate non richieste. Il database persiste le ricette su file, in un percorso configurabile e non versionato.

## Error Handling

- Un formato JSON errato o campi vuoti producono `400` e dettagli utilizzabili dal modulo; una ricetta inesistente produce `404`.
- `401` e `403` non alterano la raccolta; il client invita a ripetere l'accesso quando la sessione non è più valida e segnala gli altri rifiuti.
- Errori di database o di rete non diventano raccolte vuote o successi: il server registra l'errore senza dati sensibili e il client mostra un messaggio comprensibile.
- Gli errori di avvio dovuti a configurazione o storage non disponibile sono espliciti; non si ripiega su un database temporaneo.

## Failure Modes And Tradeoffs

- **Perdita del file database:** conservare il file su storage persistente e prevedere backup operativi; H2 locale non soddisfa da solo requisiti di alta disponibilità.
- **Sessione scaduta o token CSRF non valido:** rifiuto della scrittura e messaggio; l'utente ripete l'accesso o ricarica il modulo senza considerare la modifica salvata.
- **Distribuzione senza proxy o fallback SPA:** login e apertura diretta potrebbero fallire; documentare e verificare la configurazione della stessa origine e del fallback.
- **Indisponibilità del back-end:** indicare l'errore sui pannelli interessati; la lettura offline non è prevista.

## Verification Plan

- Test di integrazione delle API: elenco, dettaglio, `404`, creazione, modifica, campi vuoti, `400`, persistenza dopo riavvio con database su file temporaneo.
- Test di sicurezza: letture pubbliche, scritture anonime rifiutate, credenziali valide e invalide, CSRF assente o errato, disconnessione e successiva scrittura rifiutata, configurazione amministratore mancante.
- Test dei componenti Angular: stati indice e dettaglio, campi e formattazione condivisa, modifica precompilata, validazione, errori di rete, sessione e disconnessione.
- Test end-to-end con le due applicazioni e database temporaneo: percorso pubblico, accesso amministrativo, creazione, modifica, ricaricamento diretto e riavvio back-end; controllare navigazione da tastiera e annunci degli errori.
- Verificare che build e test usino configurazione esplicita, senza credenziali o dati reali, e che la documentazione descriva installazione, proxy, storage e avvio separato.

## Requirement Coverage

| Requirement | Covered By |
| --- | --- |
| `R1` | Componente indice e lettura pubblica API; test elenco, navigazione, vuoto ed errore. |
| `R2` | Componente dettaglio condiviso, rotta diretta e API per identificativo; test campi, ritorno, `404` e indisponibilità. |
| `R3` | Pannello di gestione, validazione e API di scrittura con repository; test creazione, modifica, errori e persistenza. |
| `R4` | Sessione Spring Security, CSRF e pannello di accesso; test autenticazione, autorizzazione e disconnessione. |
| `R5` | Controlli etichettati, tastiera e annunci di errore; test di accessibilità. |
| `NFR1` | H2 su file persistente e prova di riavvio. |
| `NFR2` | Autorizzazione server-side e test delle API dirette. |
| `NFR3` | Interfaccia accessibile e verifiche con tastiera e lettori di schermo. |
