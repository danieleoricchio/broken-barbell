/* ==========================================================================
   Broken Barbell — comportamento del sito (jQuery)
   1. Menu            4. Mappa al clic
   2. Dati palestra   5. Form
   3. Orari e stato   6. Dati strutturati
   ========================================================================== */

$(function () {
  "use strict";

  var SITE = window.SITE;

  /* 1. Menu ---------------------------------------------------------------- */

  var $toggle = $(".nav-toggle");
  var $nav = $("#site-nav");

  $toggle.on("click", function () {
    var open = !$nav.hasClass("is-open");
    $nav.toggleClass("is-open", open);
    $toggle.attr("aria-expanded", String(open));
  });

  $(document).on("keydown", function (e) {
    if (e.key === "Escape" && $nav.hasClass("is-open")) {
      $nav.removeClass("is-open");
      $toggle.attr("aria-expanded", "false").trigger("focus");
    }
  });

  // Evidenzia la voce di menu della pagina corrente
  var page = location.pathname.split("/").pop().replace(/\.html$/, "") || "index";
  $nav.find("a").each(function () {
    var target = ($(this).attr("href") || "").replace(/\.html$/, "");
    if (target === page) {
      $(this).attr("aria-current", "page");
    }
  });

  /* 2. Dati palestra ------------------------------------------------------- */
  // Ogni elemento con data-site="..." viene riempito da js/site-data.js

  var a = SITE.address;
  var fullAddress = a.street + ", " + a.zip + " " + a.city + " (" + a.province + ")";
  var mapsLink = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(SITE.mapQuery);

  $('[data-site="name"]').text(SITE.name);
  $('[data-site="legal"]').text(SITE.legalName);
  $('[data-site="address"]').text(fullAddress);
  $('[data-site="address-link"]').attr("href", mapsLink);
  $('[data-site="phone"]').text(SITE.phone.display).attr("href", "tel:" + SITE.phone.href);
  $('[data-site="email"]').text(SITE.email).attr("href", "mailto:" + SITE.email);
  $('[data-site="year"]').text(new Date().getFullYear());
  if (SITE.vat) {
    $('[data-site="vat"]').text("P. IVA " + SITE.vat).removeClass("todo");
  }

  var ICONS = {
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="0.6"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 8H17V4.5h-2.5A3.5 3.5 0 0 0 11 8v2.5H8.5V14H11v6.5h3.5V14H17l.5-3.5h-3V8.5c0-.3.2-.5.5-.5z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4.1A8 8 0 1 1 8.3 18.8L4 20z"/></svg>'
  };
  var SOCIAL_LABELS = { instagram: "Instagram", facebook: "Facebook", whatsapp: "WhatsApp" };

  $("[data-social]").each(function () {
    var $list = $(this);
    $.each(SITE.social, function (key, url) {
      if (!url) { return; }
      $("<li>").append(
        $("<a>", { href: url, target: "_blank", rel: "noopener" })
          .append(ICONS[key] || "")
          .append($("<span>").text(SOCIAL_LABELS[key] || key))
      ).appendTo($list);
    });
  });

  /* 3. Orari e stato "aperto ora" ------------------------------------------ */

  // Giorno e ora attuali a Merone, qualunque sia il fuso di chi guarda il sito
  function nowInRome() {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Rome",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(new Date());
    var map = {};
    $.each(parts, function (_, p) { map[p.type] = p.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[map.weekday], minutes: (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10) };
  }

  function toMinutes(hhmm) {
    var p = hhmm.split(":");
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }

  function hoursFor(day) {
    return $.grep(SITE.hours, function (h) { return h.day === day; })[0] || { label: "", slots: [] };
  }

  function slotsText(slots) {
    if (!slots.length) { return "Chiuso"; }
    return $.map(slots, function (s) { return s[0] + "–" + s[1]; }).join(", ");
  }

  function openStatus() {
    var now = nowInRome();
    var today = hoursFor(now.day);
    var i, s;

    for (i = 0; i < today.slots.length; i++) {
      s = today.slots[i];
      if (now.minutes >= toMinutes(s[0]) && now.minutes < toMinutes(s[1])) {
        return { open: true, text: "Aperto ora, fino alle " + s[1] };
      }
    }
    for (i = 0; i < today.slots.length; i++) {
      s = today.slots[i];
      if (now.minutes < toMinutes(s[0])) {
        return { open: false, text: "Chiuso ora, apre oggi alle " + s[0] };
      }
    }
    for (i = 1; i <= 7; i++) {
      var next = hoursFor((now.day + i) % 7);
      if (next.slots.length) {
        var when = i === 1 ? "domani" : next.label.toLowerCase();
        return { open: false, text: "Chiuso ora, apre " + when + " alle " + next.slots[0][0] };
      }
    }
    return { open: false, text: "Chiuso" };
  }

  var today = nowInRome().day;

  $("[data-hours]").each(function () {
    var $body = $("<tbody>");
    $.each(SITE.hours, function (_, h) {
      $("<tr>")
        .toggleClass("is-today", h.day === today)
        .append($("<th>", { scope: "row" }).text(h.label))
        .append($("<td>").text(slotsText(h.slots)))
        .appendTo($body);
    });
    $(this).find("tbody").remove().end().append($body);
  });

  $("[data-today-hours]").text(slotsText(hoursFor(today).slots));

  var status = openStatus();
  $("[data-open-status]")
    .text(status.text)
    .addClass(status.open ? "is-open" : "is-closed");

  /* 4. Mappa al clic ------------------------------------------------------- */
  // L'iframe di Google Maps parte solo dopo il clic: niente cookie di terze
  // parti al caricamento della pagina.

  $(".map").on("click", "[data-map-load]", function () {
    var $map = $(this).closest(".map");
    $map.empty().append(
      $("<iframe>", {
        src: "https://www.google.com/maps?q=" + encodeURIComponent(SITE.mapQuery) + "&output=embed",
        title: "Mappa: " + SITE.name + ", " + fullAddress,
        loading: "lazy",
        referrerpolicy: "no-referrer-when-downgrade",
        allowfullscreen: ""
      })
    );
  });

  /* 5. Form ---------------------------------------------------------------- */

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function clearErrors($form) {
    $form.find(".has-error").removeClass("has-error");
    $form.find(".field__error").remove();
    $form.find("[aria-invalid]").removeAttr("aria-invalid aria-describedby");
    $form.find(".form-message").remove();
  }

  function showError($input, message) {
    var $field = $input.closest(".field");
    if ($field.hasClass("has-error")) { return; }
    var id = ($input.attr("id") || $input.attr("name")) + "-error";
    $field.addClass("has-error")
      .append($("<span>", { "class": "field__error", id: id }).text(message));
    $input.attr({ "aria-invalid": "true", "aria-describedby": id });
  }

  function validate($form) {
    clearErrors($form);

    $form.find("[required]").each(function () {
      var $input = $(this);
      if ($input.is(":checkbox")) {
        if (!$input.prop("checked")) { showError($input, "Serve il tuo consenso per poterti rispondere."); }
      } else if (!String($input.val() || "").trim()) {
        showError($input, "Questo campo è obbligatorio.");
      }
    });

    $form.find('input[type="email"]').each(function () {
      var value = String($(this).val() || "").trim();
      if (value && !EMAIL_RE.test(value)) {
        showError($(this), "Controlla l'indirizzo email: sembra incompleto.");
      }
    });

    var $firstInvalid = $form.find("[aria-invalid]").first();
    if ($firstInvalid.length) {
      $firstInvalid.trigger("focus");
      return false;
    }
    return true;
  }

  // Trasforma i campi in un oggetto; le caselle multiple diventano un elenco
  function collect($form) {
    var data = {};
    $.each($form.serializeArray(), function (_, item) {
      if (data[item.name] === undefined) {
        data[item.name] = item.value;
      } else {
        data[item.name] = [].concat(data[item.name], item.value);
      }
    });
    delete data.website; // campo trappola anti-spam, controllato prima dell'invio
    data.form = $form.data("form");
    data.page = location.pathname;
    data._subject = SUBJECTS[data.form] || SUBJECTS.contatti; // oggetto dell'email (Formspree)
    return data;
  }

  var SUBJECTS = {
    professionisti: "Richiesta spazi da un professionista",
    contatti: "Nuovo messaggio dal sito"
  };

  function showSuccess($form) {
    var $ok = message("ok", $form.data("success") || "Messaggio inviato.", "Ti rispondiamo appena possibile all'indirizzo che ci hai lasciato.");
    $form.replaceWith($ok);
    $ok.trigger("focus");
  }

  function message(type, title, detail) {
    return $("<div>", { "class": "form-message form-message--" + type + " field--full", role: type === "ok" ? "status" : "alert", tabindex: "-1" })
      .append($("<p>").text(title))
      .append(detail ? $("<p>").html(detail) : "");
  }

  $("form[data-form]").attr("novalidate", "novalidate").on("submit", function (e) {
    e.preventDefault();
    var $form = $(this);
    var $button = $form.find('button[type="submit"]');
    var label = $button.text();

    if (!validate($form)) { return; }

    // Se il campo trappola è compilato è un bot: fingiamo l'invio senza spedire nulla
    if (String($form.find('[name="website"]').val() || "").trim()) {
      showSuccess($form);
      return;
    }

    $button.prop("disabled", true).text("Invio in corso…");

    $.ajax({
      url: SITE.formEndpoint,
      method: "POST",
      contentType: "application/json",
      dataType: "json", // chiede la risposta in JSON (necessario per Formspree)
      data: JSON.stringify(collect($form)),
      timeout: 15000
    }).done(function () {
      showSuccess($form);
    }).fail(function () {
      var $err = message(
        "error",
        "Invio non riuscito: il messaggio non è partito.",
        'Riprova tra poco, oppure scrivici a <a href="mailto:' + SITE.email + '">' + SITE.email +
        '</a> o chiama il <a href="tel:' + SITE.phone.href + '">' + SITE.phone.display + "</a>."
      );
      $form.append($err);
      $button.prop("disabled", false).text(label);
      $err.trigger("focus");
    });
  });

  /* 6. Dati strutturati (schema.org) --------------------------------------- */
  // Aiutano Google a mostrare indirizzo, telefono e orari nei risultati.

  if ($("body").is("[data-jsonld]")) {
    var DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var spec = [];
    $.each(SITE.hours, function (_, h) {
      $.each(h.slots, function (_, s) {
        spec.push({ "@type": "OpeningHoursSpecification", dayOfWeek: DAY_NAMES[h.day], opens: s[0], closes: s[1] });
      });
    });
    var sameAs = $.grep($.map(SITE.social, function (url) { return url; }), function (url) {
      return url && url.indexOf("wa.me") === -1;
    });

    $("<script>", { type: "application/ld+json" }).text(JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ExerciseGym",
      name: SITE.name,
      legalName: SITE.legalName,
      url: SITE.url,
      telephone: SITE.phone.href,
      email: SITE.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: a.street,
        postalCode: a.zip,
        addressLocality: a.city,
        addressRegion: a.province,
        addressCountry: "IT"
      },
      openingHoursSpecification: spec,
      sameAs: sameAs
    })).appendTo("head");
  }
});
