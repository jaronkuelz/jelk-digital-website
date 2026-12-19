/* Smash Rakete – Demo-Website von Jelkdigital
   Alle Texte und Zeiten stehen in index.html (data-Attribute und Tabelle). */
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
     Öffnungszeiten: heutigen Tag markieren, Status im Startbereich
     ------------------------------------------------------------------ */
  var table = document.getElementById('zeiten-tabelle');
  var status = document.getElementById('oeffnungsstatus');
  if (!table) return;

  var days = {};
  table.querySelectorAll('tr[data-days]').forEach(function (row) {
    row.getAttribute('data-days').split(',').forEach(function (d) { days[d.trim()] = row; });
  });

  function toMinutes(value) {
    var parts = value.split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1] || '0', 10);
  }
  /* „22:00“ → „22“, „11:30“ → „11:30“ */
  function hourLabel(value) {
    var parts = value.split(':');
    var h = String(parseInt(parts[0], 10));
    return parts[1] && parts[1] !== '00' ? h + ':' + parts[1] : h;
  }
  function fill(template, values) {
    return (template || '').replace(/\{(\w+)\}/g, function (match, key) {
      return values[key] != null ? values[key] : match;
    });
  }

  var now = new Date();
  var today = now.getDay();
  var minutes = now.getHours() * 60 + now.getMinutes();
  var row = days[String(today)];

  if (row) {
    row.classList.add('is-heute');
    var marke = document.createElement('span');
    marke.className = 'heute-marke';
    marke.textContent = body.getAttribute('data-heute-label') || '';
    row.querySelector('th').appendChild(marke);
  }

  if (!status || !row) return;
  var cell = row.querySelector('td');
  var von = cell.getAttribute('data-von');
  var bis = cell.getAttribute('data-bis');
  var text;

  /* Letzte Bestellung x Minuten vor Schluss: danach gilt der Laden als zu */
  var letzte = parseInt(table.getAttribute('data-letzte-bestellung') || '0', 10);
  if (von && bis && minutes >= toMinutes(von) && minutes < toMinutes(bis) - letzte) {
    text = fill(body.getAttribute('data-status-offen'), { bis: hourLabel(bis) });
    status.classList.add('is-offen');
  } else if (von && minutes < toMinutes(von)) {
    text = fill(body.getAttribute('data-status-spaeter'), { von: hourLabel(von) });
  } else {
    /* nächster Tag mit Öffnungszeit */
    for (var i = 1; i <= 7; i++) {
      var next = days[String((today + i) % 7)];
      var nextCell = next && next.querySelector('td');
      if (nextCell && nextCell.getAttribute('data-von')) {
        var name = i === 1 ? 'Morgen' : next.querySelector('th').firstChild.textContent.trim();
        text = fill(body.getAttribute('data-status-zu'), { tag: name, von: hourLabel(nextCell.getAttribute('data-von')) });
        break;
      }
    }
  }
  if (text) {
    status.textContent = text;
    status.hidden = false;
  }
})();
