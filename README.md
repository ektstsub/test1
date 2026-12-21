# Raccolta di ricette

Il progetto comprende due applicazioni separate: `backend` (Spring Boot) e
`frontend` (Angular).

## Avvio locale con Podman

Questa configurazione è destinata allo sviluppo locale: usa HTTP e pubblica il
sito solo su `127.0.0.1:4200`. Il back-end è accessibile soltanto attraverso
il proxy del front-end. Non esporla su Internet o su una rete non fidata.

1. Copiare l'intero progetto, compresi `compose.yaml`, `backend/`, `frontend/`
   e `scripts/`, nella propria Ubuntu WSL. I file presenti nella sessione
   remota non sono automaticamente disponibili sul PC.
2. Nella stessa Ubuntu verificare `podman --version` e `podman compose version`.
   Oltre a Podman serve un provider Compose compatibile, ad esempio
   `podman-compose` o `docker-compose`, configurato per Podman. Verificare anche
   che il servizio Podman sia avviato e che il proprio utente possa utilizzarlo.
3. Da un terminale Ubuntu, nella cartella del progetto, eseguire:

   ```bash
   bash scripts/podman-up.sh
   ```

   Inserire nome utente e password dell'amministratore quando richiesti. Lo
   script genera un hash bcrypt in un container temporaneo e non salva la
   password in un file o nella cronologia. Servono accesso a Internet per
   scaricare immagini e dipendenze e spazio per la prima build.
4. Attendere l'avvio di Spring Boot, poi aprire
   **http://localhost:4200** nel browser Windows. Se non risponde, provare
   prima dalla stessa Ubuntu `curl http://127.0.0.1:4200/` e verificare i log.
   L'inoltro di `localhost` da Windows dipende dalla configurazione WSL.

Lo script richiede le credenziali a ogni esecuzione: utilizzare le stesse se
non si intende cambiarle. L'hash è presente nella configurazione del container
e può essere letto da chi ha accesso a Podman; non usare credenziali di
produzione. Il database è conservato nel volume Podman `recipes-data`, anche
quando i container vengono ricreati.

Per visualizzare lo stato e i log, o fermare i container senza cancellare i
dati, dalla radice del progetto:

```bash
podman compose ps
podman compose logs -f
podman compose down
```

Non aggiungere `-v` a `down` se si desidera conservare le ricette. Per il
backup del database, arrestare prima i container. Le immagini sono ricostruite
eseguendo nuovamente lo script dopo una modifica al codice.

L'avvio separato senza container è descritto in `backend/README.md` e
`frontend/README.md`. Per una distribuzione non locale servono HTTPS e una
gestione appropriata dei segreti: vedere `backend/README.md`.
