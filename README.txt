ENDY CHARACTER STUDIO 0.2.0 — EXPERIMENTAL

AVVIO
1. Estrai tutto lo ZIP in una cartella, conservando la sottocartella data.
2. Apri index.html in Chrome. Non serve installare dipendenze.
3. Se il browser blocca gli script locali, usa una normale pubblicazione statica
   (ad esempio GitHub Pages) oppure un server HTTP locale.

CATALOGO
Modifica data/catalog.js con un editor di testo (es. VS Code), salva e ricarica.
È un file JavaScript contenente un oggetto dati in sintassi JSON: conserva
"window.ENDY_CATALOG =" all'inizio e il punto e virgola finale. Usa solo file
fidati: è uno script eseguito dal browser. Non è ancora un sistema di import
sicuro di pacchetti di terze parti.
- fields: elenchi per i campi esistenti, ad esempio phys.hairstyle.
- species: specie per famiglia.
- garments: oggetti con type, slot, themes e materials.
- colors, fits, conditions, closures: opzioni comuni dell'editor outfit.
Per aggiungere una voce a un campo esistente, aggiungi una stringa all'array.
Per aggiungere un capo, duplica una voce garments e modifica i valori.
Per cambiare le regole anatomiche o aggiungere nuovi campi serve ancora il motore.
Alcuni campi (es. ali, corna, pelliccia, specie-specifici) hanno regole interne
che possono prevalere sugli elenchi generici. I menu non sono tutti gerarchici:
la ricerca è disponibile; per i capi è disponibile anche il filtro per regione.

PROVA
Load Endy -> Outfit + accessories -> Coordinated outfit.
Blocca un capo, rigenera e controlla che rimanga identico.
Add garment -> cerca un capo -> modifica colori, materiali, dettagli.
Essential determina la conservazione dei capi opzionali nel profilo Minimal.
Copy full / Save full TXT produce la descrizione ricca del soggetto; JSON conserva
la struttura completa, anche i dettagli esclusi dall'output corrente.
Perchance: seleziona Minimal, Standard o Rich manualmente.

LIMITI
Un soggetto per workspace. Scene Compiler a quattro soggetti e bridge Perchance
non inclusi. Nessun test di generazione immagini o limite token misurato.
Il randomizer per temi è euristico; può usare fallback per i capi principali.
Non simula fisicamente la visibilità degli strati o tutti i conflitti di fit.
I lock sono per capo (oltre ai lock individuali di fisionomia e posa).
L'archivio locale 0.2 è separato da quello 0.1. Import JSON 0.1 converte i capi
principali ma non migra automaticamente le vecchie palette/condizioni globali.
Esporta il backup originale prima di migrare.

TEST
Controllo sintattico JS e test funzionali Chromium con catalogo incorporato
nel documento per il test e storage simulato (navigazione file:// e localhost
bloccata nell'ambiente di test). Apertura reale e storage effettivo da verificare.
