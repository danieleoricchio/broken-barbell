/* ==========================================================================
   Broken Barbell — comportamento del sito (jQuery)
   1. Menu            4. Mappa al clic
   2. Dati palestra   5. WhatsApp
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

  // Su telefono il menu si chiude dopo aver scelto una sezione
  $nav.on("click", "a", function () {
    $nav.removeClass("is-open");
    $toggle.attr("aria-expanded", "false");
  });

  // Evidenzia nel menu la sezione che si sta guardando
  var $links = $nav.find('a[href^="#"]');
  var $sections = $links.map(function () {
    var $target = $($(this).attr("href"));
    return $target.length ? $target[0] : null;
  });

  function markCurrentSection() {
    var line = $(window).scrollTop() + $(".site-header").outerHeight() + 80;
    var current = null;
    $sections.each(function () {
      if ($(this).offset().top <= line) { current = this.id; }
    });
    // In fondo alla pagina vale sempre l'ultima sezione (Contatti)
    if ($(window).scrollTop() + $(window).height() >= $(document).height() - 4) {
      current = $sections.last().attr("id");
    }
    $links.each(function () {
      if ($(this).attr("href") === "#" + current) {
        $(this).attr("aria-current", "true");
      } else {
        $(this).removeAttr("aria-current");
      }
    });
  }

  if ($sections.length) {
    var ticking = false;
    $(window).on("scroll resize", function () {
      if (ticking) { return; }
      ticking = true;
      window.requestAnimationFrame(function () {
        markCurrentSection();
        ticking = false;
      });
    });
    markCurrentSection();
  }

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

  /* 5. WhatsApp ------------------------------------------------------------ */
  // Ogni link con data-whatsapp="chiave" apre la chat con il messaggio
  // corrispondente in SITE.whatsapp.messages.

  $("[data-whatsapp]").each(function () {
    var text = SITE.whatsapp.messages[$(this).data("whatsapp")] || "";
    var url = "https://wa.me/" + SITE.whatsapp.number + (text ? "?text=" + encodeURIComponent(text) : "");
    $(this).attr({ href: url, target: "_blank", rel: "noopener" });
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
