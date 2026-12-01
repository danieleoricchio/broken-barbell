# Broken Barbell — sito web (base)

Sito statico multi-pagina in HTML, CSS e jQuery. Nessun framework e nessuna fase di build:
i file che vedi sono quelli che vanno online.

## Struttura

```
index.html            Home: hero, orari e contatti, discipline, foto, mappa
chi-siamo.html        Storia, soci, personal trainer
servizi.html          Cross training, powerlifting, sala pesi, personal training
professionisti.html   Spazi per P.T. esterni + form di richiesta
contatti.html         Contatti, orari, mappa, form di contatto
privacy.html          Informativa privacy (da scrivere)

css/style.css         Unico foglio di stile, con indice in testa
js/site-data.js       Dati della palestra: orari, indirizzo, telefono, social
js/main.js            Menu, orari, stato "aperto ora", mappa, form (jQuery)
js/vendor/            jQuery 4.0.0, servito in locale
fonts/                Big Shoulders Display e Hanken Grotesk (licenza OFL), in locale
img/                  Segnaposto del logo e favicon provvisoria

functions/api/contact.js   Invio dei form su Cloudflare Pages
api/contact.js             Invio dei form su Vercel
vercel.json                URL senza ".html" su Vercel
```

## Provarlo in locale

Le pagine si aprono anche con doppio clic. Per avere gli stessi percorsi del sito online:

```
npx serve .          # oppure: python -m http.server 8000
```

In locale i form mostrano "Invio non riuscito": è corretto, la funzione di invio esiste solo online.

## Dove si modifica cosa

- **Orari, indirizzo, telefono, email, social**: solo in `js/site-data.js`. Gli elementi HTML con
  `data-site="..."`, `data-hours`, `data-open-status` e `data-social` vengono riempiti da lì.
  Il testo scritto dentro quegli elementi è solo un ripiego se JavaScript non parte.
- **Header e footer**: sono ripetuti identici nelle 6 pagine (blocchi marcati con un commento).
  Una modifica al menu va riportata in tutte: con trova-e-sostituisci su più file è un attimo.
- **Colori, font, spaziature**: variabili CSS in cima a `css/style.css`.
- **Foto**: ogni `<div class="photo photo--placeholder">` va sostituito con
  `<div class="photo"><img src="img/nome.jpg" alt="descrizione"></div>`. Le varianti
  `photo--wide`, `photo--square`, `photo--tall` fissano le proporzioni.
- **Logo**: sostituire `img/logo-placeholder.svg` (o cambiare il `src` in header e footer).

## Cose da completare

Cerca `todo` nel progetto: i testi evidenziati in giallo sono segnaposto.

- [ ] Orari definitivi (le fonti online danno orari diversi tra loro)
- [ ] Profilo Instagram da confermare, eventuale link WhatsApp
- [ ] Partita IVA nel footer (`vat` in `site-data.js`)
- [ ] Testi: storia, presentazione dei soci, nomi dei trainer, punti dei servizi
- [ ] Pagina professionisti: tariffe, regole di accesso, risposte alle FAQ
- [ ] Abbonamenti e prezzi nella pagina Servizi
- [ ] Informativa privacy
- [ ] Logo, favicon, fotografie
- [ ] Tutti i testi dei servizi sono bozze: vanno riletti dai soci

Nota sul nome "CrossFit": è un marchio registrato, utilizzabile solo dalle palestre affiliate.
Nel sito è scritto "cross training"; se Broken Barbell è affiliata si può sostituire.

## Pubblicazione

Il sito è statico: basta un hosting che serva file. L'unica parte "server" è la funzione che
riceve i form e manda una email tramite [Resend](https://resend.com).

### Cloudflare Pages (consigliato: gratuito anche per siti commerciali)

1. Carica il progetto su un repository GitHub o GitLab.
2. Cloudflare > Workers & Pages > crea un progetto Pages collegato al repository.
   Nessun comando di build, cartella di output: `/`.
3. In Settings > Variables aggiungi `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`.
4. Collega il dominio.

Usa `functions/api/contact.js`; la cartella `api/` e `vercel.json` si possono cancellare.

### Vercel

1. Importa il repository su Vercel (preset "Other", nessun comando di build).
2. In Settings > Environment Variables aggiungi le stesse tre variabili.

Usa `api/contact.js`; la cartella `functions/` si può cancellare. Attenzione: il piano gratuito
Hobby di Vercel è riservato a progetti personali non commerciali, quindi per il sito di una
palestra serve il piano Pro a pagamento.

### Email dei form (Resend)

1. Crea un account Resend e verifica il dominio della palestra (record DNS).
2. Crea una chiave API e mettila in `RESEND_API_KEY`.
3. `CONTACT_FROM` deve essere un mittente del dominio verificato, per esempio
   `Sito Broken Barbell <sito@brokenbarbell.com>`. `CONTACT_TO` è la casella che riceve.

Le due funzioni sono state provate con un servizio email simulato, non con un account Resend
reale: il primo invio vero va verificato dopo la pubblicazione.

In alternativa, senza funzione: un servizio di form come Formspree o Web3Forms. Basta mettere
il loro indirizzo in `formEndpoint` dentro `js/site-data.js`.

## Scelte tecniche

- **Niente backend Java o .NET**: per cinque pagine e due form sarebbe un server da mantenere e
  pagare senza alcun vantaggio. Se in futuro servono area riservata o prenotazioni, si aggiunge.
- **Font e jQuery in locale**: nessuna richiesta a server esterni al caricamento.
- **Mappa al clic**: Google Maps si carica solo quando l'utente la chiede, così la pagina non
  imposta cookie di terze parti e non serve un banner cookie per la mappa.
- **Dati strutturati**: la home scrive un blocco schema.org (`ExerciseGym`) con indirizzo e orari
  presi da `site-data.js`, utile per la scheda nei risultati di Google.
