/* Café Milchmond – Demo-Website von Jelkdigital
   Alle Texte und Öffnungszeiten stehen in index.html (data-Attribute und <template>). */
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
    motif.textContent = img.alt;

    var file = document.createElement('span');
    file.className = 'media__placeholder-file';
    var w = parseInt(img.getAttribute('width'), 10);
    var h = parseInt(img.getAttribute('height'), 10);
    var gcd = function (a, b) { return b ? gcd(b, a % b) : a; };
    var ratio = (w && h) ? (w / gcd(w, h)) + ':' + (h / gcd(w, h)) + ', ' + w + ' × ' + h + ' px' : '';
    file.textContent = img.getAttribute('src') + (ratio ? ' · ' + ratio : '');

    [label, motif, file].forEach(function (el) { el.setAttribute('aria-hidden', 'true'); });
    box.append(label, motif, file);
    media.appendChild(box);
  }

  /* Fehlt nur die kleine Fassung (srcset), wird die große Datei (src) geladen; erst dann der Platzhalter */
  function handleError(img) {
    if (img.hasAttribute('srcset')) {
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.addEventListener('error', function () { showPlaceholder(img); }, { once: true });
      img.src = img.getAttribute('src');
    } else {
      showPlaceholder(img);
    }
  }

  document.querySelectorAll('.media img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) {
      handleError(img);
    } else {
      img.addEventListener('error', function () { handleError(img); }, { once: true });
    }
  });

  /* ------------------------------------------------------------------
     Mobiles Menü
     ------------------------------------------------------------------ */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var toggleLabel = toggle && toggle.querySelector('.nav-toggle__label');
  var nav = document.getElementById('hauptnavigation');
  var desktop = window.matchMedia('(min-width: 1024px)');

  function setMenu(open, returnFocus) {
    if (!toggle) return;
    header.classList.toggle('is-open', open);
    body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggleLabel.textContent = body.getAttribute(open ? 'data-menu-close-label' : 'data-menu-open-label');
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
     Öffnungszeiten: heutigen Tag markieren, Status im Startbereich
     ------------------------------------------------------------------ */
  var table = document.getElementById('oeffnungszeiten-tabelle');
  var status = document.getElementById('oeffnungsstatus');

  function toMinutes(value) {
    if (!value) return null;
    var parts = value.split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1] || '0', 10);
  }

  function hourLabel(value) {
    /* „08:00“ → „8“, „08:30“ → „8.30“ */
    var parts = value.split(':');
    var h = String(parseInt(parts[0], 10));
    return parts[1] && parts[1] !== '00' ? h + '.' + parts[1] : h;
  }

  function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, function (match, key) {
      return values[key] != null ? values[key] : match;
    });
  }

  /* Uhrzeit des Cafés (Europe/Berlin), unabhängig von der Zeitzone des Geräts */
  var WOCHENTAGE = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function cafeNow() {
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

  if (table) {
    var rows = {};
    table.querySelectorAll('tr[data-day]').forEach(function (row) {
      rows[row.getAttribute('data-day')] = row;
    });
    var copies = document.querySelectorAll('[data-status-kopie]');
    var markedDay = null;

    function markToday(day) {
      if (day === markedDay) return;
      table.querySelectorAll('tr.is-today').forEach(function (row) {
        row.classList.remove('is-today');
        var old = row.querySelector('.hours__badge');
        if (old) old.remove();
      });
      var row = rows[day];
      if (row) {
        row.classList.add('is-today');
        var badge = document.createElement('span');
        badge.className = 'hours__badge';
        badge.textContent = table.getAttribute('data-text-today') || '';
        row.querySelector('th').appendChild(badge);
      }
      markedDay = day;
    }

    function statusText(now) {
      var todayRow = rows[now.day];
      if (!status || !todayRow) return null;
      var open = todayRow.getAttribute('data-open');
      var close = todayRow.getAttribute('data-close');
      var breakfast = todayRow.getAttribute('data-breakfast');
      var breakfastNote = '';
      if (open && breakfast) {
        breakfastNote = now.minutes < toMinutes(breakfast)
          ? fill(status.getAttribute('data-text-breakfast') || '', { fruehstueck: hourLabel(breakfast) })
          : status.getAttribute('data-text-breakfast-over') || '';
      }

      if (open && now.minutes < toMinutes(open)) {
        return { state: 'later', text: fill(status.getAttribute('data-text-later'), { start: hourLabel(open) }) + breakfastNote };
      }
      if (open && now.minutes < toMinutes(close)) {
        return { state: 'open', text: fill(status.getAttribute('data-text-open'), { ende: hourLabel(close) }) + breakfastNote };
      }
      /* Nächsten Öffnungstag suchen */
      for (var i = 1; i <= 7; i++) {
        var row = rows[(now.day + i) % 7];
        var start = row && row.getAttribute('data-open');
        if (start) {
          var dayName = i === 1
            ? status.getAttribute('data-text-tomorrow')
            : fill(status.getAttribute('data-text-weekday'), {
                wochentag: row.querySelector('th').firstChild.textContent.trim()
              });
          return { state: 'closed', text: fill(status.getAttribute('data-text-closed'), { tag: dayName, start: hourLabel(start) }) };
        }
      }
      return null;
    }

    function updateStatus() {
      var now = cafeNow();
      markToday(now.day);
      var result = statusText(now);
      if (!result) return;
      status.setAttribute('data-state', result.state);
      status.querySelector('.status__text').textContent = result.text;
      copies.forEach(function (el) { el.textContent = result.text; });
    }

    updateStatus();
    /* Aktuell halten, wenn die Seite lange offen bleibt */
    setInterval(updateStatus, 60000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) updateStatus();
    });
  }

  /* ------------------------------------------------------------------
     Impressum und Datenschutz per Anker öffnen
     ------------------------------------------------------------------ */
  function openTargetDetails() {
    if (!location.hash) return;
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target && target.tagName === 'DETAILS') {
      target.open = true;
      var summary = target.querySelector('summary');
      if (summary) summary.focus({ preventScroll: true });
    }
  }

  window.addEventListener('hashchange', openTargetDetails);
  openTargetDetails();

  /* ------------------------------------------------------------------
     Kontaktformular (Demo, ohne Versand)
     ------------------------------------------------------------------ */
  var form = document.getElementById('kontaktformular');
  if (!form) return;

  var formStatus = form.querySelector('.form__status');

  function errorFor(field) {
    if (field.type === 'checkbox') {
      return field.checked ? '' : field.getAttribute('data-error-missing');
    }
    var value = field.value.trim();
    if (field.required && !value) return field.getAttribute('data-error-missing');
    if (field.type === 'email' && value && !field.checkValidity()) {
      return field.getAttribute('data-error-invalid');
    }
    return '';
  }

  function validate(field) {
    var message = errorFor(field);
    var errorEl = document.getElementById(field.id + '-fehler');
    if (message) {
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
    if (errorEl) {
      errorEl.textContent = message || '';
      errorEl.hidden = !message;
    }
    return !message;
  }

  var fields = Array.prototype.slice.call(form.querySelectorAll('[data-error-missing]'));

  fields.forEach(function (field) {
    var evt = field.type === 'checkbox' ? 'change' : 'blur';
    field.addEventListener(evt, function () {
      if (field.value.trim() || field.hasAttribute('aria-invalid') || field.type === 'checkbox') validate(field);
    });
  });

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

    showStatus('formular-demo-meldung', false);
    formStatus.focus();
  });
})();
