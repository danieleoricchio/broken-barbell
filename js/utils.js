class Utils {

  static TIME_ZONE = "Europe/Rome";
  static DAY_NAMES_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  static now(date = new Date(), timeZone = Utils.TIME_ZONE) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(date);

    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });

    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
      day: days[map.weekday],
      minutes: (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10)
    };
  }

  static toMinutes(hhmm) {
    const [h, m] = hhmm.split(":").map((n) => parseInt(n, 10));
    return h * 60 + m;
  }

  static currentYear(date = new Date()) {
    return date.getFullYear();
  }

  static hoursFor(hours, day) {
    return hours.find((h) => h.day === day) || { day, label: "", slots: [] };
  }

  static formatSlots(slots) {
    if (!slots.length) { return "Chiuso"; }
    return slots.map(([from, to]) => `${from}–${to}`).join(", ");
  }

  static openStatus(hours, now = Utils.now()) {
    const today = Utils.hoursFor(hours, now.day);

    const current = today.slots.find(([from, to]) =>
      now.minutes >= Utils.toMinutes(from) && now.minutes < Utils.toMinutes(to));
    if (current) {
      return { open: true, text: `Aperto ora, fino alle ${current[1]}` };
    }

    const laterToday = today.slots.find(([from]) => now.minutes < Utils.toMinutes(from));
    if (laterToday) {
      return { open: false, text: `Chiuso ora, apre oggi alle ${laterToday[0]}` };
    }

    for (let i = 1; i <= 7; i++) {
      const next = Utils.hoursFor(hours, (now.day + i) % 7);
      if (next.slots.length) {
        const when = i === 1 ? "domani" : next.label.toLowerCase();
        return { open: false, text: `Chiuso ora, apre ${when} alle ${next.slots[0][0]}` };
      }
    }
    return { open: false, text: "Chiuso" };
  }

  static openingHoursSpec(hours) {
    return hours.flatMap((h) => h.slots.map(([opens, closes]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: Utils.DAY_NAMES_EN[h.day],
      opens,
      closes
    })));
  }

  static formatAddress({ street, zip, city, province }) {
    return `${street}, ${zip} ${city} (${province})`;
  }

  static mapsSearchUrl(query) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  static mapsEmbedUrl(query) {
    return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
  }

  static whatsappUrl(number, text = "") {
    return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
  }

  static oncePerFrame(fn) {
    let waiting = false;
    return (...args) => {
      if (waiting) { return; }
      waiting = true;
      window.requestAnimationFrame(() => {
        fn(...args);
        waiting = false;
      });
    };
  }
}
