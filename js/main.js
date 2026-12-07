$(function () {
  "use strict";

  const SITE = window.SITE;

  function initMenu() {
    const $toggle = $(".nav-toggle");
    const $nav = $("#site-nav");

    const setOpen = (open) => {
      $nav.toggleClass("is-open", open);
      $toggle.attr("aria-expanded", String(open));
    };

    $toggle.on("click", () => setOpen(!$nav.hasClass("is-open")));

    $(document).on("keydown", (e) => {
      if (e.key === "Escape" && $nav.hasClass("is-open")) {
        setOpen(false);
        $toggle.trigger("focus");
      }
    });

    $nav.on("click", "a", () => setOpen(false));
  }

  function initScrollSpy() {
    const $links = $('#site-nav a[href^="#"]');
    const $sections = $links
      .map(function () { return $($(this).attr("href")).get(0) || null; });

    if (!$sections.length) { return; }

    const mark = () => {
      const $win = $(window);
      const line = $win.scrollTop() + $(".site-header").outerHeight() + 80;
      let current = null;

      $sections.each(function () {
        if ($(this).offset().top <= line) { current = this.id; }
      });
      if ($win.scrollTop() + $win.height() >= $(document).height() - 4) {
        current = $sections.last().attr("id");
      }

      $links.each(function () {
        const isCurrent = $(this).attr("href") === `#${current}`;
        if (isCurrent) {
          $(this).attr("aria-current", "true");
        } else {
          $(this).removeAttr("aria-current");
        }
      });
    };

    $(window).on("scroll resize", Utils.oncePerFrame(mark));
    mark();
  }

  function fillSiteData() {
    $('[data-site="name"]').text(SITE.name);
    $('[data-site="legal"]').text(SITE.legalName);
    $('[data-site="address"]').text(Utils.formatAddress(SITE.address));
    $('[data-site="address-link"]').attr("href", Utils.mapsSearchUrl(SITE.mapQuery));
    $('[data-site="phone"]').text(SITE.phone.display).attr("href", `tel:${SITE.phone.href}`);
    $('[data-site="email"]').text(SITE.email).attr("href", `mailto:${SITE.email}`);
    $('[data-site="year"]').text(Utils.currentYear());

    if (SITE.vat) {
      $('[data-site="vat"]').text(`P. IVA ${SITE.vat}`).removeClass("todo");
    }
  }

  const SOCIAL = {
    instagram: {
      label: "Instagram",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="0.6"/></svg>'
    },
    facebook: {
      label: "Facebook",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 8H17V4.5h-2.5A3.5 3.5 0 0 0 11 8v2.5H8.5V14H11v6.5h3.5V14H17l.5-3.5h-3V8.5c0-.3.2-.5.5-.5z"/></svg>'
    }
  };

  function renderSocial() {
    $("[data-social]").each(function () {
      const $list = $(this);
      $.each(SITE.social, (key, url) => {
        if (!url || !SOCIAL[key]) { return; }
        $("<li>").append(
          $("<a>", { href: url, target: "_blank", rel: "noopener" })
            .append(SOCIAL[key].icon)
            .append($("<span>").text(SOCIAL[key].label))
        ).appendTo($list);
      });
    });
  }

  function renderHours() {
    const today = Utils.now().day;

    $("[data-hours]").each(function () {
      const $body = $("<tbody>");
      SITE.hours.forEach((h) => {
        $("<tr>")
          .toggleClass("is-today", h.day === today)
          .append($("<th>", { scope: "row" }).text(h.label))
          .append($("<td>").text(Utils.formatSlots(h.slots)))
          .appendTo($body);
      });
      $(this).find("tbody").remove().end().append($body);
    });

    $("[data-today-hours]").text(Utils.formatSlots(Utils.hoursFor(SITE.hours, today).slots));

    const status = Utils.openStatus(SITE.hours);
    $("[data-open-status]")
      .text(status.text)
      .addClass(status.open ? "is-open" : "is-closed");
  }

  function initMap() {
    $(".map").on("click", "[data-map-load]", function () {
      $(this).closest(".map").empty().append(
        $("<iframe>", {
          src: Utils.mapsEmbedUrl(SITE.mapQuery),
          title: `Mappa: ${SITE.name}, ${Utils.formatAddress(SITE.address)}`,
          loading: "lazy",
          referrerpolicy: "no-referrer-when-downgrade",
          allowfullscreen: ""
        })
      );
    });
  }

  function initWhatsApp() {
    $("[data-whatsapp]").each(function () {
      const text = SITE.whatsapp.messages[$(this).data("whatsapp")] || "";
      $(this).attr({
        href: Utils.whatsappUrl(SITE.whatsapp.number, text),
        target: "_blank",
        rel: "noopener"
      });
    });
  }

  function addStructuredData() {
    if (!$("body").is("[data-jsonld]")) { return; }

    const a = SITE.address;
    const data = {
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
      openingHoursSpecification: Utils.openingHoursSpec(SITE.hours),
      sameAs: Object.values(SITE.social).filter(Boolean)
    };

    $("<script>", { type: "application/ld+json" }).text(JSON.stringify(data)).appendTo("head");
  }

  initMenu();
  initScrollSpy();
  fillSiteData();
  renderSocial();
  renderHours();
  initMap();
  initWhatsApp();
  addStructuredData();
});
