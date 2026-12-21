# Back-end ricette

Applicazione Spring Boot separata dal front-end. Richiede Java 21 e Maven 3.9.9; le versioni sono indicate in `.mise.toml` nella radice del progetto.

Da `backend/`, avviare con `mvn spring-boot:run`. Le API di lettura sono `GET /api/recipes` e `GET /api/recipes/{id}` sulla porta 8080. Il database H2 su file viene creato in `backend/data/recipes`; configurare `RECIPES_DATABASE_URL` con un URL JDBC H2 su file per scegliere un percorso persistente differente. Conservare e sottoporre a backup il database a server arrestato.

Prima dell'avvio configurare `RECIPES_ADMIN_USERNAME` e `RECIPES_ADMIN_PASSWORD_HASH` tramite un gestore di segreti o variabili d'ambiente protette. L'hash deve essere un hash bcrypt con prefisso `{bcrypt}` e costo almeno 10, prodotto con uno strumento affidabile compatibile con Spring Security. Non aggiungere credenziali reali al repository né digitarle in comandi registrati nella cronologia. Senza configurazione valida l'avvio fallisce. Le credenziali presenti nelle risorse di test sono dati fittizi e non vanno usate in produzione.

Le letture delle ricette sono pubbliche. Per creare o modificare una ricetta, recuperare `GET /api/auth/csrf` mantenendo il cookie di sessione; la risposta indica `headerName` e `token`. Inviare `POST /api/auth/login` con `username` e `password` come `application/x-www-form-urlencoded`, cookie e header CSRF. Dopo l'accesso recuperare un nuovo token e inviarlo con le scritture. `GET /api/auth/session` restituisce lo stato autenticato; `POST /api/auth/logout` richiede il token corrente e invalida la sessione. Le risposte `401` e `403` non effettuano redirect.

Fuori dallo sviluppo locale servire front-end e API sulla stessa origine tramite un reverse proxy HTTPS attendibile, senza esporre direttamente il back-end. Configurare il proxy per inoltrare correttamente lo schema HTTPS e impostare `SERVER_SERVLET_SESSION_COOKIE_SECURE=true` per inviare i cookie solo su HTTPS. Non memorizzare password o cookie di sessione nel browser storage.

Da radice, eseguire `mise exec -- bash scripts/verify-backend-recipes.sh` e `mise exec -- bash scripts/verify-backend-security.sh`. Le verifiche usano una copia temporanea e non modificano il repository.
