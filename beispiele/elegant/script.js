/* Noctelle – Demo-Website von Jelkdigital
   Alle Texte stehen in index.html (data-Attribute und <template>). */
(function () {
  'use strict';

  window.noctelleReady = true;

  var doc = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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
    /* Empfohlenes Format aus width/height des <img> */
    var w = parseInt(img.getAttribute('width'), 10);
    var h = parseInt(img.getAttribute('height'), 10);
    var gcd = function (a, b) { return b ? gcd(b, a % b) : a; };
    var ratio = (w && h) ? (w / gcd(w, h)) + ':' + (h / gcd(w, h)) + ', ' + w + ' × ' + h + ' px' : '';
    file.textContent = img.getAttribute('src') + (ratio ? ' · ' + ratio : '');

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
     Langsames Einblenden
     ------------------------------------------------------------------ */
  var reveals = document.querySelectorAll('.reveal');

  function showAll() {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    reveals.forEach(function (el) { observer.observe(el); });

    /* Bei Sprung per Anker oder Suche im Browser alles zeigen */
    window.addEventListener('beforeprint', showAll);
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
     Reservierungsformular (Demo, ohne Versand)
     ------------------------------------------------------------------ */
  var form = document.getElementById('reservierungsformular');
  if (!form) return;

  var status = form.querySelector('.form__status');
  var dateInput = form.querySelector('#datum');
  var closedDays = (form.getAttribute('data-closed-days') || '')
    .split(',')
    .filter(Boolean)
    .map(Number);

  function todayISO() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  if (dateInput) dateInput.min = todayISO();

  function errorFor(field) {
    if (field.type === 'checkbox') {
      return field.checked ? '' : field.getAttribute('data-error-missing');
    }

    var value = field.value.trim();
    if (field.required && !value) return field.getAttribute('data-error-missing');

    if (field.type === 'email' && value && !field.checkValidity()) {
      return field.getAttribute('data-error-invalid');
    }

    if (field === dateInput && value) {
      if (value < todayISO()) return field.getAttribute('data-error-past');
      var day = new Date(value + 'T12:00:00').getDay();
      if (closedDays.indexOf(day) !== -1) return field.getAttribute('data-error-closed');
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
    var evt = (field.tagName === 'SELECT' || field.type === 'checkbox' || field.type === 'date') ? 'change' : 'blur';
    field.addEventListener(evt, function () {
      if (field.value || field.hasAttribute('aria-invalid') || field.type === 'checkbox') validate(field);
    });
  });

  function showStatus(templateId, isError) {
    var tpl = document.getElementById(templateId);
    status.textContent = '';
    status.classList.toggle('is-error', !!isError);
    if (tpl) status.appendChild(tpl.content.cloneNode(true));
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
    status.focus();
  });
})();
