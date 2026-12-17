/* Gasthaus Ellernbrook – Demo-Website von Jelkdigital
   Alle Texte und Zeiten stehen in index.html (data-Attribute und <template>). */
(function () {
  'use strict';

  var body = document.body;

  /* ------------------------------------------------------------------
     Platzhalter für fehlende Bilder
     ------------------------------------------------------------------ */
  function showPlaceholder(img) {
    var media = img.closest('.media');
    if (!media || media.classList.contains('media--missing')) return;
    media.classList.add('media--missing');

    var box = document.createElement('div');
    box.className = 'media__placeholder';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', img.alt);

    var label = document.createElement('span');
    label.className = 'media__placeholder-label';
    label.textContent = body.getAttribute('data-placeholder-label') || '';

    var motif = document.createElement('span');
    motif.className = 'media__placeholder-motiv';
    motif.textContent = img.alt;

    var file = document.createElement('span');
    file.className = 'media__placeholder-file';
    var w = parseInt(img.getAttribute('width'), 10);
    var h = parseInt(img.getAttribute('height'), 10);
    var gcd = function (a, b) { return b ? gcd(b, a % b) : a; };
    var ratio = (w && h) ? (w / gcd(w, h)) + ':' + (h / gcd(w, h)) + ', ' + w + ' × ' + h + ' px' : '';
    file.textContent = img.getAttribute('data-placeholder-file') || (img.getAttribute('src') + (ratio ? ' · ' + ratio : ''));

    [label, motif, file].forEach(function (el) { el.setAttribute('aria-hidden', 'true'); });
    box.append(label, motif, file);
    media.appendChild(box);
  }

  document.querySelectorAll('.media img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) {
      showPlaceholder(img);
    } else {
      img.addEventListener('error', function () { showPlaceholder(img); }, { once: true });
    }
  });

  /* ------------------------------------------------------------------
     Mobiles Menü
     ------------------------------------------------------------------ */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('hauptnavigation');
  var desktop = window.matchMedia('(min-width: 1024px)');

  function setMenu(open, returnFocus) {
    if (!toggle) return;
    header.classList.toggle('is-open', open);
    body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.nav-toggle__label').textContent =
      body.getAttribute(open ? 'data-menu-close-label' : 'data-menu-open-label');
    if (!open && returnFocus) toggle.focus();
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('is-open')) setMenu(false, true);
    });
    /* Fokus im offenen Menü halten */
    header.addEventListener('keydown', function (event) {
      if (event.key !== 'Tab' || !header.classList.contains('is-open')) return;
      var items = [toggle].concat(Array.prototype.slice.call(nav.querySelectorAll('a')));
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    desktop.addEventListener('change', function (event) {
      if (event.matches) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------
     Leiste unten nur zeigen, wenn die Buttons im Startbereich nicht sichtbar sind
     ------------------------------------------------------------------ */
  var leiste = document.querySelector('.aktionsleiste');
  var heroButtons = document.querySelector('.hero__buttons');
  if (leiste && heroButtons && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      leiste.classList.toggle('is-verdeckt', entries[0].isIntersecting);
    }).observe(heroButtons);
  }

  /* ------------------------------------------------------------------
     Öffnungszeiten: heutigen Tag markieren, Status im Startbereich
     ------------------------------------------------------------------ */
  var table = document.getElementById('zeiten-tabelle');
  var status = document.getElementById('oeffnungsstatus');
  var rows = {};
  if (table) {
    table.querySelectorAll('tr[data-day]').forEach(function (row) {
      rows[row.getAttribute('data-day')] = row;
    });
  }

  function toMinutes(value) {
    if (!value) return null;
    var parts = value.split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1] || '0', 10);
  }

  /* „17:00“ → „17“, „11:30“ → „11.30“ */
  function hourLabel(value) {
    var parts = value.split(':');
    var h = String(parseInt(parts[0], 10));
    return parts[1] && parts[1] !== '00' ? h + '.' + parts[1] : h;
  }

  function fill(template, values) {
    return (template || '').replace(/\{(\w+)\}/g, function (match, key) {
      return values[key] != null ? values[key] : match;
    });
  }

  function dayName(row) {
    return row.querySelector('th').firstChild.textContent.trim();
  }

  /* Uhrzeit des Gasthauses (Europe/Berlin), unabhängig von der Zeitzone des Geräts */
  var WOCHENTAGE = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function localNow() {
    var now = new Date();
    try {
      var parts = {};
      new Intl.DateTimeFormat('en-US', {
        timeZone: 'Europe/Berlin', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(now).forEach(function (p) { parts[p.type] = p.value; });
      return { day: WOCHENTAGE[parts.weekday], minutes: parseInt(parts.hour, 10) * 60 + parseInt(parts.minute, 10) };
    } catch (e) {
      return { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
    }
  }

  var markedDay = null;
  function markToday(day) {
    if (!table || day === markedDay) return;
    table.querySelectorAll('tr.is-today').forEach(function (row) {
      row.classList.remove('is-today');
      var old = row.querySelector('.zeiten__heute');
      if (old) old.remove();
    });
    var row = rows[day];
    if (row) {
      row.classList.add('is-today');
      var badge = document.createElement('span');
      badge.className = 'zeiten__heute';
      badge.textContent = table.getAttribute('data-text-today') || '';
      row.querySelector('th').appendChild(badge);
    }
    markedDay = day;
  }

  function statusText(now) {
    var today = rows[now.day];
    if (!status || !today) return null;
    var open = today.getAttribute('data-open');
    var close = today.getAttribute('data-close');
    var kitchen = today.getAttribute('data-kitchen');

    if (open && now.minutes < toMinutes(close)) {
      if (now.minutes < toMinutes(open)) {
        return {
          main: fill(status.getAttribute('data-text-later'), { start: hourLabel(open) }),
          kitchen: kitchen ? fill(status.getAttribute('data-text-kitchen-open'), { kueche: hourLabel(kitchen) }) : ''
        };
      }
      return {
        main: fill(status.getAttribute('data-text-open'), { ende: hourLabel(close) }),
        kitchen: kitchen
          ? (now.minutes < toMinutes(kitchen)
              ? fill(status.getAttribute('data-text-kitchen-open'), { kueche: hourLabel(kitchen) })
              : status.getAttribute('data-text-kitchen-closed'))
          : ''
      };
    }
    /* Nächsten Öffnungstag suchen */
    for (var i = 1; i <= 7; i++) {
      var row = rows[(now.day + i) % 7];
      var start = row && row.getAttribute('data-open');
      if (start) {
        var tag = i === 1
          ? status.getAttribute('data-text-tomorrow')
          : fill(status.getAttribute('data-text-weekday'), { wochentag: dayName(row) });
        return { main: fill(status.getAttribute('data-text-closed'), { tag: tag, start: hourLabel(start) }), kitchen: '' };
      }
    }
    return null;
  }

  function updateStatus() {
    var now = localNow();
    markToday(now.day);
    var result = statusText(now);
    if (!result) return;
    status.querySelector('.status__haupt').textContent = result.main;
    status.querySelector('.status__kueche').textContent = result.kitchen;
  }

  if (table) {
    updateStatus();
    setInterval(updateStatus, 60000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) updateStatus();
    });
  }

  /* ------------------------------------------------------------------
     Anfrageformular (Demo, ohne Versand und ohne Speicherung)
     ------------------------------------------------------------------ */
  var form = document.getElementById('anfrageformular');
  if (!form) return;

  var formStatus = form.querySelector('.form__status');
  var datum = form.querySelector('#datum');
  var uhrzeit = form.querySelector('#uhrzeit');
  var personen = form.querySelector('#personen');

  /* Frühestes Datum: heute (Ortszeit des Geräts reicht hier) */
  function isoToday() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  datum.min = isoToday();

  function anlass() {
    var checked = form.querySelector('input[name="anlass"]:checked');
    return checked ? checked.value : 'tisch';
  }

  /* Links mit data-anlass wählen den Anlass vor („Feier anfragen“) */
  document.querySelectorAll('a[data-anlass]').forEach(function (link) {
    link.addEventListener('click', function () {
      var radio = form.querySelector('input[name="anlass"][value="' + link.getAttribute('data-anlass') + '"]');
      if (radio) radio.checked = true;
    });
  });

  function rowForDate(value) {
    var parts = value.split('-');
    var day = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)).getDay();
    return rows[day];
  }

  function errorFor(field) {
    var value = field.value.trim();
    if (field.required && !value) return field.getAttribute('data-error-missing');

    if (field === datum) {
      if (value < datum.min) return datum.getAttribute('data-error-past');
      var row = rowForDate(value);
      /* Anfragen nur für Öffnungstage */
      if (row && !row.getAttribute('data-open')) return form.getAttribute('data-error-ruhetag');
    }

    if (field === uhrzeit && datum.value && anlass() === 'tisch') {
      var r = rowForDate(datum.value);
      var open = r && r.getAttribute('data-open');
      var kitchen = r && r.getAttribute('data-kitchen');
      if (open && kitchen) {
        var t = toMinutes(value);
        /* Tisch frühestens zur Öffnung, spätestens vor Küchenschluss */
        if (t < toMinutes(open) || t >= toMinutes(kitchen)) {
          return fill(form.getAttribute('data-error-zeit'), { start: hourLabel(open), kueche: hourLabel(kitchen) });
        }
      }
    }

    if (field === personen) {
      var n = Number(value);
      if (!Number.isInteger(n) || n < 1) return personen.getAttribute('data-error-invalid');
      if (n > 80) return form.getAttribute('data-error-saal');
      var maxTisch = parseInt(form.getAttribute('data-max-tisch'), 10);
      if (anlass() === 'tisch' && maxTisch && n > maxTisch) return form.getAttribute('data-error-tisch-gross');
    }

    if (field.type === 'email' && value && !field.checkValidity()) {
      return field.getAttribute('data-error-invalid');
    }
    return '';
  }

  function validate(field) {
    var message = errorFor(field);
    var errorEl = document.getElementById(field.id + '-fehler');
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    if (errorEl) {
      errorEl.textContent = message || '';
      errorEl.hidden = !message;
    }
    return !message;
  }

  var fields = Array.prototype.slice.call(form.querySelectorAll('[data-error-missing]'));

  fields.forEach(function (field) {
    field.addEventListener('blur', function () {
      if (field.value.trim() || field.hasAttribute('aria-invalid')) validate(field);
    });
  });

  /* Anlass oder Datum geändert: abhängige Felder neu prüfen, falls schon markiert */
  function recheck() {
    [datum, uhrzeit, personen].forEach(function (f) {
      if (f.hasAttribute('aria-invalid') || (f.value && f === uhrzeit && datum.value)) validate(f);
    });
  }
  form.querySelectorAll('input[name="anlass"]').forEach(function (r) { r.addEventListener('change', recheck); });
  /* Hinweis unter „Uhrzeit“: Küchenzeiten des gewählten Tages */
  var uhrzeitHilfe = document.getElementById('uhrzeit-hilfe');
  function updateHint() {
    if (!uhrzeitHilfe) return;
    var r = datum.value && rowForDate(datum.value);
    if (!r) { uhrzeitHilfe.textContent = ''; return; }
    var open = r.getAttribute('data-open');
    var kitchen = r.getAttribute('data-kitchen');
    uhrzeitHilfe.textContent = open && kitchen
      ? fill(form.getAttribute('data-hint-zeit'), { wochentag: dayName(r), start: hourLabel(open), kueche: hourLabel(kitchen) })
      : fill(form.getAttribute('data-hint-ruhetag'), { wochentag: dayName(r) });
  }
  datum.addEventListener('change', function () {
    updateHint();
    if (uhrzeit.value) validate(uhrzeit);
  });
  updateHint();

  function showStatus(templateId, isError) {
    var tpl = document.getElementById(templateId);
    formStatus.textContent = '';
    formStatus.classList.toggle('is-error', !!isError);
    if (tpl) formStatus.appendChild(tpl.content.cloneNode(true));
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var firstInvalid = null;
    fields.forEach(function (field) {
      if (!validate(field) && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      showStatus('formular-fehler-meldung', true);
      firstInvalid.focus();
      return;
    }
    /* Demo: nichts wird gesendet oder gespeichert. Zusammenfassung über der Demo-Meldung */
    showStatus('formular-demo-meldung', false);
    var d = datum.value.split('-');
    var recap = document.createElement('span');
    recap.className = 'form__recap';
    recap.textContent = fill(form.getAttribute(anlass() === 'feier' ? 'data-recap-feier' : 'data-recap-tisch'), {
      personen: personen.value,
      datum: dayName(rowForDate(datum.value)) + ', ' + d[2] + '.' + d[1] + '.' + d[0],
      uhrzeit: hourLabel(uhrzeit.value)
    });
    formStatus.insertBefore(recap, formStatus.firstChild);
    formStatus.focus();
  });
})();
