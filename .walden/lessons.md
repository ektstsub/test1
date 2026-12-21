# Walden Lessons

Review this file before non-trivial work when the current request matches past mistakes, rejections, or validation failures.

## Lessons

<!-- Append entries with: walden lesson log --feature <name> --phase <phase> --trigger "..." --lesson "..." --guardrail "..." -->
### 2026-12-21T09:09:03Z | raccolta-ricette | execute
- Trigger: La verifica di regressione della persistenza falliva dopo l'aggiunta della configurazione di test
- Lesson: Una risorsa application.properties di test omonima oscura la configurazione principale, incluse le impostazioni dello schema.
- Guardrail: Quando si aggiunge configurazione di test, verificare che mantenga le proprietà applicative necessarie e rieseguire la prova di persistenza.

### 2026-12-21T09:13:52Z | raccolta-ricette | execute
- Trigger: I test Angular hanno rilevato un aggiornamento non notificato nella modalità zoneless
- Lesson: Campi ordinari modificati dalle risposte HTTP non notificano automaticamente Angular zoneless.
- Guardrail: Usare segnali per lo stato asincrono e verificare caricamento ed errori nei test dei componenti.

### 2026-12-21T09:25:19Z | raccolta-ricette | execute
- Trigger: La prima scansione di accessibilità E2E ha rilevato violazioni nell'interfaccia
- Lesson: I test funzionali e la presenza di etichette non garantiscono contrasto sufficiente o coerenza tra nome accessibile e testo visibile.
- Guardrail: Eseguire una scansione accessibile in un browser reale, diagnosticare i singoli elementi e correggere le cause prima di completare la prova.
