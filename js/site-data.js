/* ==========================================================================
   Dati della palestra — UNICO posto in cui modificarli.
   main.js li legge e li scrive in tutte le pagine (barra in alto, home,
   contatti, footer, dati strutturati per Google).
   ========================================================================== */

window.SITE = {
  name: "Broken Barbell",
  legalName: "Broken Barbell s.s.d. a r.l.",
  vat: "", // TODO: partita IVA / codice fiscale (obbligatoria nel footer)

  address: {
    street: "Via Brianza 3",
    zip: "22046",
    city: "Merone",
    province: "CO"
  },

  // Telefono: "display" è quello mostrato, "href" quello composto al clic
  phone: { display: "379 220 3488", href: "+393792203488" },
  email: "info@brokenbarbell.com",

  // Lascia una stringa vuota per nascondere un social
  social: {
    instagram: "https://www.instagram.com/broken.barbell/", // TODO: confermare
    facebook: "https://www.facebook.com/bb.broken.barbell/",
    whatsapp: "" // es. "https://wa.me/393792203488"
  },

  // TODO: confermare gli orari con i soci (le fonti online non concordano).
  // day: 0 = domenica, 1 = lunedì ... 6 = sabato.
  // slots: una o più fasce [apertura, chiusura]; array vuoto = chiuso.
  hours: [
    { day: 1, label: "Lunedì", slots: [["10:00", "22:00"]] },
    { day: 2, label: "Martedì", slots: [["10:00", "22:00"]] },
    { day: 3, label: "Mercoledì", slots: [["10:00", "22:00"]] },
    { day: 4, label: "Giovedì", slots: [["10:00", "22:00"]] },
    { day: 5, label: "Venerdì", slots: [["10:00", "22:00"]] },
    { day: 6, label: "Sabato", slots: [["10:00", "14:00"]] },
    { day: 0, label: "Domenica", slots: [] }
  ],

  // Testo cercato su Google Maps (mappa e link "Indicazioni")
  mapQuery: "Broken Barbell, Via Brianza 3, 22046 Merone CO",

  // Indirizzo a cui i form inviano i dati.
  // GitHub Pages: crea un form su https://formspree.io e incolla qui il suo
  // indirizzo (es. "https://formspree.io/f/abcdwxyz"). Vedi README.
  // Cloudflare Pages o Vercel: usa "/api/contact" (funzione già nel progetto).
  formEndpoint: "https://formspree.io/f/TUO_CODICE",

  url: "https://www.brokenbarbell.com"
};
