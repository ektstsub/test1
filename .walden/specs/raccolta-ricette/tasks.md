---
walden_schema_version: v1alpha1
status: approved
approved_at: 2026-12-21T08:59:59Z
last_modified: 2026-12-21T09:17:43Z
approved_fingerprint: sha256:7c4b38933a3d1556cbdc933e1bf7897b43fea7fb65d691b698a5c20b85749542
source_design_approved_at: 2026-12-21T08:58:33Z
source_design_fingerprint: sha256:cb9a56d124f0cdca347e362ad7aed1c14ac200f8b087fd3ecca9aa6beab98461
---

# Piano di implementazione

Ogni script di verifica sotto indicato sarà creato nell'attività corrispondente. Gli script eseguono i test in una copia temporanea, non modificano il repository, terminano eventuali processi avviati e falliscono se i test previsti non vengono eseguiti. Le verifiche browser usano solo Chromium già disponibile nell'ambiente. Le dipendenze devono essere predisposte prima della verifica.

- [x] 1. Realizzare il back-end indipendente
  - [x] 1.1 Creare `backend/` Spring Boot con build, modello, DTO, repository H2 su file, API ricette, validazione e gestione degli errori. Creare test di integrazione che dimostrino lettura pubblica, creazione, modifica, campi mancanti, JSON errato, `404`, errori di storage e persistenza dopo riavvio. Aggiungere lo script `scripts/verify-backend-recipes.sh` e documentare configurazione e comandi di avvio.
    - Requirements: `R1.AC1`, `R1.AC3`, `R1.AC4`, `R2.AC1`, `R2.AC2`, `R2.AC3`, `R2.AC4`, `R2.AC6`, `R2.AC7`, `R2.AC8`, `R3.AC2`, `R3.AC3`, `R3.AC4`, `R3.AC5`, `R3.AC7`, `R3.AC8`, `NFR1`
    - Design: Architecture; Components And Interfaces / API ricette; Data Models; Error Handling; Verification Plan.
    - Verification:
      - command: ["bash", "scripts/verify-backend-recipes.sh"]
        expect_output: "BACKEND_RECIPES_TESTS_PASSED"
        covers: ["R3.AC8"]
        timeout: 15m
  - [x] 1.2 Integrare Spring Security con autenticazione amministrativa configurata esternamente, sessione, CSRF, disconnessione e risposte API senza redirect. Proteggere le scritture e creare test per credenziali valide e invalide, sessione scaduta, assenza o errore CSRF, disconnessione e configurazione mancante. Aggiungere `scripts/verify-backend-security.sh` e documentare l'impostazione sicura delle credenziali e di HTTPS.
    - Requirements: `R4.AC1`, `R4.AC2`, `R4.AC3`, `R4.AC4`, `R4.AC5`, `NFR2`
    - Design: Components And Interfaces / Accesso amministrativo; Error Handling; Failure Modes And Tradeoffs; Verification Plan.
    - Verification:
      - command: ["bash", "scripts/verify-backend-security.sh"]
        expect_output: "BACKEND_SECURITY_TESTS_PASSED"
        covers: ["R4.AC3"]
        timeout: 15m

- [x] 2. Realizzare il front-end indipendente
  - [x] 2.1 Creare `frontend/` Angular con router, client HTTP, proxy di sviluppo, indice e dettaglio condiviso. Implementare collegamenti, caricamento diretto, visualizzazione campi, stati vuoti ed errori distinti. Aggiungere test componenti e `scripts/verify-frontend-public.sh`; documentare avvio e fallback SPA.
    - Requirements: `R1.AC1`, `R1.AC2`, `R1.AC3`, `R1.AC4`, `R2.AC1`, `R2.AC2`, `R2.AC3`, `R2.AC4`, `R2.AC5`, `R2.AC6`, `R2.AC7`, `R2.AC8`, `R2.AC9`, `R5.AC1`, `R5.AC2`, `NFR3`
    - Design: Architecture; Components And Interfaces / Front-end; Error Handling; Verification Plan.
    - Verification:
      - command: ["bash", "scripts/verify-frontend-public.sh"]
        expect_output: "FRONTEND_PUBLIC_TESTS_PASSED"
        covers: ["R1.AC1", "R1.AC2", "R1.AC3", "R1.AC4", "R2.AC1", "R2.AC2", "R2.AC3", "R2.AC4", "R2.AC5", "R2.AC6", "R2.AC7", "R2.AC8", "R2.AC9"]
        timeout: 15m
  - [x] 2.2 Integrare nell'indice i pannelli accesso e gestione con sessione e CSRF, creazione, modifica precompilata, validazione, disconnessione e messaggi accessibili. Testare credenziali errate, back-end indisponibile, errori di salvataggio, persistenza dei dati inseriti e accessibilità da tastiera; aggiungere `scripts/verify-frontend-admin.sh`.
    - Requirements: `R3.AC1`, `R3.AC2`, `R3.AC3`, `R3.AC4`, `R3.AC5`, `R3.AC6`, `R3.AC7`, `R4.AC1`, `R4.AC2`, `R4.AC4`, `R4.AC5`, `R5.AC1`, `R5.AC2`, `NFR2`, `NFR3`
    - Design: Components And Interfaces / Accesso amministrativo; Components And Interfaces / Front-end; Error Handling; Verification Plan.
    - Verification:
      - command: ["bash", "scripts/verify-frontend-admin.sh"]
        expect_output: "FRONTEND_ADMIN_TESTS_PASSED"
        covers: ["R3.AC1", "R3.AC2", "R3.AC3", "R3.AC4", "R3.AC5", "R3.AC6", "R3.AC7", "R4.AC1", "R4.AC2", "R4.AC4", "R4.AC5", "R5.AC1", "R5.AC2"]
        timeout: 15m

- [ ] 3. Verificare l'integrazione completa
  - [ ] 3.1 Creare test end-to-end con database temporaneo e server di entrambe le applicazioni: navigazione pubblica, accesso amministrativo, creazione, modifica, ricaricamento diretto, riavvio back-end, rifiuto delle modifiche anonime e disconnessione. Verificare tastiera e annunci tramite browser Chromium e controlli di accessibilità; documentare la verifica manuale con lettore di schermo. Aggiungere `scripts/verify-e2e.sh` e documentazione dell'avvio separato, proxy, storage e backup.
    - Requirements: `R1.AC1`, `R1.AC2`, `R1.AC3`, `R1.AC4`, `R2.AC1`, `R2.AC2`, `R2.AC3`, `R2.AC4`, `R2.AC5`, `R2.AC6`, `R2.AC7`, `R2.AC8`, `R2.AC9`, `R3.AC1`, `R3.AC2`, `R3.AC3`, `R3.AC4`, `R3.AC5`, `R3.AC6`, `R3.AC7`, `R3.AC8`, `R4.AC1`, `R4.AC2`, `R4.AC3`, `R4.AC4`, `R4.AC5`, `R5.AC1`, `R5.AC2`, `NFR1`, `NFR2`, `NFR3`
    - Design: Architecture; Components And Interfaces; Failure Modes And Tradeoffs; Verification Plan.
    - Verification:
      - command: ["bash", "scripts/verify-e2e.sh"]
        expect_output: "E2E_TESTS_PASSED"
        timeout: 20m
