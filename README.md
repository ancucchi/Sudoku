# SUDUKO — Versione 1.0

**SUDUKO** è un'applicazione web interattiva dedicata alla generazione e risoluzione di schemi Sudoku personalizzabili, progettata con un'interfaccia pulita, accessibile e orientata alla massima immediatezza d'uso.

---

## A cosa serve il Sudoku?

Il Sudoku è uno dei giochi di logica pura più diffusi al mondo e rappresenta molto più di un semplice passatempo. Nato nella sua forma moderna alla fine degli anni Settanta e divenuto popolare a livello internazionale grazie alla diffusione in Giappone, il Sudoku serve principalmente ad allenare la mente attraverso il ragionamento deduttivo, senza richiedere calcoli matematici complessi né conoscenze nozionistiche preliminari: i numeri da `1` a `9` fungono infatti esclusivamente da simboli distinti.

Praticare regolarmente il Sudoku offre numerosi benefici cognitivi e pratici:

- **Sviluppo del pensiero logico e deduttivo**: ogni cifra inserita deriva dall'eliminazione progressiva delle possibilità incompatibili e dall'analisi incrociata di vincoli multipli.
- **Potenziamento della concentrazione e dell'attenzione sostenuta**: completare una griglia richiede focalizzazione costante, capacità di osservazione e controllo dei dettagli per evitare conflitti nascosti.
- **Allenamento della memoria di lavoro**: tenere traccia dei numeri candidati all'interno di righe, colonne e riquadri stimola la memoria a breve termine e la flessibilità mentale.
- **Rilassamento attivo e gestione dello stress**: l'immersione in un problema logico strutturato favorisce uno stato di calma concentrazione, offrendo una pausa rigenerante dalle attività quotidiane.

Questa versione web nasce per rendere tale allenamento mentale flessibile e adattabile a ogni livello di esperienza, permettendo sia ai principianti di apprendere tramite un riscontro visivo immediato sia ai giocatori esperti di misurarsi con configurazioni impegnative e di monitorare i propri progressi nel tempo.

---

## Come funziona

### Le regole classiche

Il gioco si svolge su una griglia quadrata composta da **81 caselle** (9 righe per 9 colonne), suddivisa ulteriormente in **9 riquadri più piccoli da 3×3 caselle**. All'inizio di ogni partita alcune caselle contengono già dei numeri fissi, detti *indizi*, la cui quantità determina la difficoltà dello schema.

L'obiettivo è riempire tutte le caselle vuote utilizzando esclusivamente le cifre da **1 a 9**, rispettando tre vincoli fondamentali:

1. **Ogni riga** orizzontale deve contenere tutte le cifre da `1` a `9` senza alcuna ripetizione.
2. **Ogni colonna** verticale deve contenere tutte le cifre da `1` a `9` senza alcuna ripetizione.
3. **Ogni riquadro 3×3** (delimitato dai bordi spessi verde scuro) deve contenere tutte le cifre da `1` a `9` senza alcuna ripetizione.

### Come si gioca in questa applicazione

1. **Scelta della difficoltà**: sotto l'intestazione e la descrizione del gioco è possibile selezionare uno dei livelli predefiniti (**Facile**, **Medio**, **Difficile**, **Esperto**) oppure scegliere **Personalizzato** per impostare tramite cursore il numero esatto di caselle vuote (da 15 a 60) e generare una nuova griglia su misura.
2. **Inserimento dei numeri con tastierino 3×3**: facendo **clic con il tasto destro** su qualsiasi casella vuota si apre un popup quadrato 3×3 contenente i numeri da `1` a `9` (oltre al comando *Cancella* se la casella è già stata compilata). In alternativa, è possibile fare clic sinistro su una casella e digitare i numeri da tastiera (`1`–`9`), navigare con le frecce direzionali o cancellare con `Backspace`/`Canc`.
3. **Validazione immediata e feedback dinamico**: non appena un numero viene inserito, il sistema verifica istantaneamente la correttezza della mossa. Le mosse valide vengono evidenziate in verde smeraldo con segno di spunta, mentre quelle errate segnalano l'errore in rosso evidenziando eventuali conflitti lungo riga, colonna o riquadro.
4. **Reset e gestione della partita**: nell'angolo superiore destro è sempre disponibile il pulsante **Resetta** per riportare la griglia allo stato iniziale e azzerare il cronometro, affiancato dal selettore per attivare o disattivare i feedback sonori.
5. **Verifica finale e cronologia**: al completamento di tutte le 81 caselle, il sistema verifica l'intera soluzione, mostra un messaggio di congratulazioni con il tempo di risoluzione impiegato e salva automaticamente la partita nella **Cronologia** locale, consultabile in qualsiasi momento in una finestra dedicata con data, orario, tempo e difficoltà.

---


*Made by Ancucchi*
