/* ==========================================================================
   Versione per Cloudflare Pages (Pages Functions) della funzione che riceve
   i due form del sito e spedisce una email alla palestra tramite Resend.
   Fa le stesse cose di /api/contact.js, che è la versione per Vercel:
   tieni solo quella della piattaforma che scegli.

   Variabili da impostare nel progetto Cloudflare Pages (Settings > Variables):
     RESEND_API_KEY  chiave API di Resend (come "secret")
     CONTACT_TO      casella che riceve le richieste
     CONTACT_FROM    mittente verificato su Resend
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

function json(status, data) {
  return new Response(JSON.stringify(data), {
    status: status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}

export async function onRequestPost(context) {
  const env = context.env;
  let body = {};
  try { body = await context.request.json(); } catch (e) { body = {}; }

  // Campo trappola: se è compilato è un bot. Rispondiamo "ok" senza inviare nulla.
  if (clean(body.website)) {
    return json(200, { ok: true });
  }

  const formName = SUBJECTS[body.form] ? body.form : "contatti";
  const email = clean(body.email);
  const required = formName === "professionisti"
    ? ["nome", "cognome", "email", "telefono", "qualifica"]
    : ["nome", "email", "messaggio"];

  const missing = required.filter(function (key) { return !clean(body[key]); });
  if (missing.length || !EMAIL_RE.test(email) || clean(body.consenso) !== "si") {
    return json(400, { ok: false, error: "Dati mancanti o non validi", fields: missing });
  }

  const lines = Object.keys(LABELS)
    .filter(function (key) { return clean(body[key]); })
    .map(function (key) { return LABELS[key] + ": " + clean(body[key]); });

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    console.error("Variabili mancanti: RESEND_API_KEY, CONTACT_TO, CONTACT_FROM");
    return json(500, { ok: false, error: "Invio non configurato" });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: (SUBJECTS[formName] + ": " + clean(body.nome) + " " + clean(body.cognome)).replace(/\s+/g, " ").trim(),
        text: lines.join("\n") + "\n\nInviato dalla pagina: " + clean(body.page)
      })
    });

    if (!response.ok) {
      console.error("Resend ha risposto", response.status, await response.text());
      return json(502, { ok: false, error: "Invio non riuscito" });
    }
    return json(200, { ok: true });
  } catch (err) {
    console.error("Errore di rete verso Resend", err);
    return json(502, { ok: false, error: "Invio non riuscito" });
  }
}
