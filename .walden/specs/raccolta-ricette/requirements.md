---
walden_schema_version: v1alpha1
status: approved
approved_at: 2026-12-21T08:57:08Z
last_modified: 2026-12-21T08:57:08Z
approved_fingerprint: sha256:06074a70ee2e27479f394b5413eee65eb0abc6a29cd39be3dbdf5af1dcd5eed9
---

# Requisiti: raccolta di ricette

## Introduzione

Il sito presenta un indice di ricette e una pagina di dettaglio per ciascuna ricetta. Le pagine di dettaglio condividono la stessa formattazione e mostrano nome, categoria, ingredienti e procedimento. Il back-end Spring Boot e il front-end Angular sono due applicazioni separate.

## Requisiti

### R1 Indice delle ricette

**User Story:** Come visitatore, voglio consultare l'indice, per scegliere una ricetta.

#### Acceptance Criteria

1. `R1.AC1` WHEN il visitatore apre la pagina indice, the system SHALL mostrare i nomi delle ricette disponibili.
   - Acceptance check: ogni ricetta disponibile compare nell'indice con il proprio nome.
2. `R1.AC2` WHEN il visitatore seleziona una ricetta dall'indice, the system SHALL aprire la pagina di dettaglio corrispondente.
   - Acceptance check: la pagina aperta mostra la ricetta selezionata.
3. `R1.AC3` WHILE la raccolta non contiene ricette, the system SHALL mostrare nell'indice un messaggio che indica che la raccolta è vuota.
   - Acceptance check: con una raccolta vuota, l'indice mostra un messaggio esplicito anziché un elenco privo di spiegazione.
4. `R1.AC4` IF il caricamento dell'indice fallisce, THEN the system SHALL mostrare un messaggio che segnala l'errore.
   - Acceptance check: se il back-end non è raggiungibile, l'indice mostra un errore invece di indicare che la raccolta è vuota.

### R2 Dettaglio della ricetta

**User Story:** Come visitatore, voglio leggere una ricetta, per conoscerne ingredienti e procedimento.

#### Acceptance Criteria

1. `R2.AC1` WHEN il visitatore apre una pagina di dettaglio, the system SHALL mostrare il nome della ricetta.
   - Acceptance check: il nome mostrato corrisponde alla ricetta aperta.
2. `R2.AC2` WHEN il visitatore apre una pagina di dettaglio, the system SHALL mostrare la categoria della ricetta.
   - Acceptance check: la categoria mostrata corrisponde alla ricetta aperta.
3. `R2.AC3` WHEN il visitatore apre una pagina di dettaglio, the system SHALL mostrare gli ingredienti della ricetta.
   - Acceptance check: gli ingredienti mostrati corrispondono alla ricetta aperta.
4. `R2.AC4` WHEN il visitatore apre una pagina di dettaglio, the system SHALL mostrare il procedimento della ricetta.
   - Acceptance check: il procedimento mostrato corrisponde alla ricetta aperta.
5. `R2.AC5` The system SHALL usare la stessa formattazione per tutte le pagine di dettaglio delle ricette.
   - Acceptance check: le pagine di dettaglio presentano gli stessi campi nello stesso ordine.
6. `R2.AC6` WHEN il visitatore apre direttamente l'indirizzo di una ricetta esistente, the system SHALL mostrare il dettaglio della ricetta corrispondente.
   - Acceptance check: l'indirizzo di una ricetta salvata resta apribile dopo il ricaricamento.
7. `R2.AC7` IF il visitatore apre l'indirizzo di una ricetta inesistente, THEN the system SHALL mostrare un messaggio che segnala che la ricetta non esiste.
   - Acceptance check: un identificativo sconosciuto produce un messaggio di ricetta non trovata.
8. `R2.AC8` IF il caricamento di una ricetta fallisce per indisponibilità del back-end, THEN the system SHALL mostrare un messaggio che segnala l'errore di caricamento.
   - Acceptance check: un errore di comunicazione non viene presentato come ricetta inesistente.
9. `R2.AC9` WHEN il visitatore seleziona il collegamento all'indice dal dettaglio, the system SHALL aprire la pagina indice.
   - Acceptance check: il collegamento dal dettaglio conduce all'elenco delle ricette.

### R3 Gestione delle ricette

**User Story:** Come gestore, voglio inserire e aggiornare le ricette tramite un'interfaccia, per mantenere aggiornata la raccolta.

<!-- assumed: la gestione avviene in un pannello dell'indice, senza introdurre un terzo tipo di pagina -->

#### Acceptance Criteria

1. `R3.AC1` WHEN il gestore apre il pannello di gestione nell'indice, the system SHALL mostrare i campi nome, categoria, ingredienti e procedimento.
   - Acceptance check: il pannello consente di specificare ciascuno dei quattro campi.
2. `R3.AC2` WHEN il gestore salva una nuova ricetta valida nel pannello, the system SHALL aggiungerla alla raccolta.
   - Acceptance check: la ricetta salvata compare nell'indice anche dopo il ricaricamento della pagina.
3. `R3.AC3` WHEN il gestore salva le modifiche valide a una ricetta esistente nel pannello, the system SHALL aggiornare la ricetta nella raccolta.
   - Acceptance check: i valori aggiornati compaiono nel dettaglio anche dopo il ricaricamento della pagina.
4. `R3.AC4` IF il gestore tenta di salvare una ricetta con un campo obbligatorio vuoto, THEN the system SHALL indicare i campi da correggere.
   - Acceptance check: i campi obbligatori vuoti sono identificati nel pannello.
5. `R3.AC5` IF il gestore tenta di salvare una ricetta con un campo obbligatorio vuoto, THEN the system SHALL impedire il salvataggio.
   - Acceptance check: la raccolta non cambia dopo il tentativo.
6. `R3.AC6` WHEN l'amministratore seleziona la modifica di una ricetta esistente, the system SHALL mostrare nel pannello i valori attuali della ricetta.
   - Acceptance check: i quattro campi del pannello contengono i valori della ricetta selezionata.
7. `R3.AC7` IF il salvataggio fallisce, THEN the system SHALL mostrare un messaggio di errore senza dichiarare il salvataggio riuscito.
   - Acceptance check: in caso di errore del back-end non viene mostrata una conferma di successo.
8. `R3.AC8` The system SHALL conservare le ricette salvate anche dopo il riavvio del back-end.
   - Acceptance check: una ricetta creata o modificata resta consultabile dopo il riavvio.

### R4 Accesso amministrativo

**User Story:** Come amministratore, voglio accedere in modo autenticato alla gestione, per proteggere la raccolta da modifiche non autorizzate.

<!-- assumed: l'accesso amministrativo è disponibile nell'indice senza introdurre un terzo tipo di pagina -->

#### Acceptance Criteria

1. `R4.AC1` WHEN un visitatore inserisce credenziali amministrative valide e conferma l'accesso, the system SHALL consentire l'uso del pannello di gestione.
   - Acceptance check: l'amministratore autenticato può aprire il pannello e salvare una ricetta valida.
2. `R4.AC2` IF un visitatore conferma credenziali non valide, THEN the system SHALL mostrare un messaggio di accesso non riuscito.
   - Acceptance check: con credenziali errate viene mostrato un errore senza esporre le credenziali.
3. `R4.AC3` IF una richiesta di creazione o modifica non proviene da un amministratore autenticato, THEN the system SHALL rifiutare la richiesta.
   - Acceptance check: una richiesta diretta al back-end senza autenticazione valida non modifica la raccolta.
4. `R4.AC4` WHEN l'amministratore seleziona la disconnessione, the system SHALL terminare la sua sessione di accesso.
   - Acceptance check: dopo la disconnessione le successive richieste di modifica non sono autorizzate.
5. `R4.AC5` IF il servizio di autenticazione non è disponibile durante l'accesso, THEN the system SHALL mostrare un messaggio che segnala l'impossibilità di accedere.
   - Acceptance check: un errore di comunicazione non viene presentato come accesso riuscito.

### R5 Accessibilità della navigazione

**User Story:** Come visitatore che usa tastiera o lettore di schermo, voglio navigare e ricevere informazioni sugli errori, per utilizzare il sito.

#### Acceptance Criteria

1. `R5.AC1` The system SHALL consentire di raggiungere tutti i controlli interattivi mediante tastiera.
   - Acceptance check: collegamenti, campi e pulsanti sono raggiungibili e attivabili senza mouse.
2. `R5.AC2` WHEN viene mostrato un messaggio di errore, the system SHALL renderlo rilevabile dai lettori di schermo.
   - Acceptance check: il messaggio viene annunciato dal lettore di schermo senza richiedere la ricerca visiva.

## Non-Functional Requirements

- `NFR1` La raccolta deve mantenere i dati salvati attraverso i riavvii del back-end.
- `NFR2` La modifica delle ricette deve essere riservata agli amministratori autenticati anche tramite accesso diretto alle API.
- `NFR3` Navigazione e messaggi di errore devono essere accessibili con tastiera e lettori di schermo.

## Constraints And Dependencies

- `C1` Il back-end deve essere un'applicazione Spring Boot separata dal front-end.
- `C2` Il front-end deve essere un'applicazione Angular separata dal back-end e dipendere dalle API del back-end per i dati.
- `C3` Il sito deve avere un tipo di pagina indice e un tipo di pagina di dettaglio condiviso dalle ricette; gestione e accesso devono essere integrati nell'indice.
- `C4` Le ricette devono comprendere nome, categoria, ingredienti e procedimento, tutti obbligatori.

## Out Of Scope

- Registrazione pubblica degli utenti e gestione di più ruoli.
- Eliminazione delle ricette.
- Ricerca, filtri, immagini e commenti.
