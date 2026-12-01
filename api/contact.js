/* ==========================================================================
   Funzione serverless (Vercel) che riceve i due form del sito e spedisce
   una email alla palestra tramite Resend (https://resend.com).

   Variabili d'ambiente da impostare su Vercel:
     RESEND_API_KEY  chiave API di Resend
     CONTACT_TO      casella che riceve le richieste (es. info@brokenbarbell.com)
     CONTACT_FROM    mittente verificato su Resend (es. "Sito Broken Barbell <sito@brokenbarbell.com>")

   Nessuna dipendenza npm: usa fetch, già incluso in Node 18+.
   ========================================================================== */

const LABELS = {
  nome: "Nome",
  cognome: "Cognome",
  email: "Email",
  telefono: "Telefono",
  qualifica: "Qualifica",
  spazi: "Spazi di interesse",
  ore: "Ore a settimana",
  fasce: "Fasce orarie",
  argomento: "Argomento",
  messaggio: "Messaggio"
};

const SUBJECTS = {
  professionisti: "Richiesta spazi da un professionista",
  contatti: "Nuovo messaggio dal sito"
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value) {
  const text = Array.isArray(value) ? value.join(", ") : String(value == null ? "" : value);
  return text.replace(/\r/g, "").trim().slice(0, 4000);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Metodo non consentito" });
  }

  let body = req.body || {};
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }

  // Campo trappola: se è compilato è un bot. Rispondiamo "ok" senza inviare nulla.
  if (clean(body.website)) {
    return res.status(200).json({ ok: true });
  }

  const formName = SUBJECTS[body.form] ? body.form : "contatti";
  const email = clean(body.email);
  const required = formName === "professionisti"
    ? ["nome", "cognome", "email", "telefono", "qualifica"]
    : ["nome", "email", "messaggio"];

  const missing = required.filter(function (key) { return !clean(body[key]); });
  if (missing.length || !EMAIL_RE.test(email) || clean(body.consenso) !== "si") {
    return res.status(400).json({ ok: false, error: "Dati mancanti o non validi", fields: missing });
  }

  const lines = Object.keys(LABELS)
    .filter(function (key) { return clean(body[key]); })
    .map(function (key) { return LABELS[key] + ": " + clean(body[key]); });

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO || !CONTACT_FROM) {
    console.error("Variabili d'ambiente mancanti: RESEND_API_KEY, CONTACT_TO, CONTACT_FROM");
    return res.status(500).json({ ok: false, error: "Invio non configurato" });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + RESEND_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [CONTACT_TO],
        reply_to: email,
        subject: (SUBJECTS[formName] + ": " + clean(body.nome) + " " + clean(body.cognome)).replace(/\s+/g, " ").trim(),
        text: lines.join("\n") + "\n\nInviato dalla pagina: " + clean(body.page)
      })
    });

    if (!response.ok) {
      console.error("Resend ha risposto", response.status, await response.text());
      return res.status(502).json({ ok: false, error: "Invio non riuscito" });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Errore di rete verso Resend", err);
    return res.status(502).json({ ok: false, error: "Invio non riuscito" });
  }
};
