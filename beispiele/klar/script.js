/* Elektro Hollerbeck – kleine Helfer ohne Framework.
   Alle Texte stehen in index.html (data-Attribute), nicht hier. */
(function () {
  'use strict';

  var body = document.body;
  var label = function (name, fallback) { return body.getAttribute('data-' + name) || fallback || ''; };

  /* 1. Platzhalter, wenn ein Bild fehlt ---------------------------------- */
  function platzhalter(img) {
    var fig = img.closest('figure');
    if (!fig || fig.classList.contains('media--missing')) return;
    fig.classList.add('media--missing');
    var box = document.createElement('div');
    box.className = 'media__platzhalter';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', img.alt);
    var titel = document.createElement('strong');
    titel.textContent = label('placeholder-label', 'Bild fehlt');
    var motiv = document.createElement('span');
    motiv.textContent = img.alt;
    var datei = document.createElement('span');
    datei.textContent = fig.getAttribute('data-placeholder-file') || '';
    box.append(titel, motiv, datei);
    img.replaceWith(box);
  }
  document.querySelectorAll('figure.media img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) platzhalter(img);
    else img.addEventListener('error', function () { platzhalter(img); });
  });

  /* 2. Mobiles Menü ------------------------------------------------------- */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('hauptnavigation');
  if (header && toggle && nav) {
    var text = toggle.querySelector('.nav-toggle__text');
    var desktop = window.matchMedia('(min-width: 1024px)');
    var setzen = function (offen) {
      header.classList.toggle('is-open', offen);
      body.classList.toggle('nav-open', offen);
      toggle.setAttribute('aria-expanded', String(offen));
      if (text) text.textContent = offen ? label('menu-close-label', 'Schließen') : label('menu-open-label', 'Menü');
    };
    toggle.addEventListener('click', function () { setzen(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a') && !desktop.matches) setzen(false); });
    document.addEventListener('keydown', function (e) {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (e.key === 'Escape') { setzen(false); toggle.focus(); return; }
      if (e.key === 'Tab') {
        var ziele = [toggle].concat(Array.prototype.slice.call(nav.querySelectorAll('a')));
        var erstes = ziele[0], letztes = ziele[ziele.length - 1];
        if (e.shiftKey && document.activeElement === erstes) { e.preventDefault(); letztes.focus(); }
        else if (!e.shiftKey && document.activeElement === letztes) { e.preventDefault(); erstes.focus(); }
      }
    });
    desktop.addEventListener('change', function (e) { if (e.matches) setzen(false); });
  }

  /* 3. Erreichbarkeit: heutige Zeile und Status --------------------------- */
  var tabelle = document.getElementById('zeiten-tabelle');
  var status = document.getElementById('erreichbar-status');
  if (tabelle) {
    var jetzt = new Date();
    var tag = jetzt.getDay();
    var minuten = jetzt.getHours() * 60 + jetzt.getMinutes();
    var zuMin = function (s) { var p = s.split(':'); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); };
    var zeilen = Array.prototype.slice.call(tabelle.querySelectorAll('tr[data-days]'));
    var zeileFuer = function (d) { return zeilen.filter(function (z) { return z.getAttribute('data-days').split(' ').indexOf(String(d)) !== -1; })[0]; };
    var zeiten = function (z) { var td = z && z.querySelector('td[data-von]'); return td ? { von: td.getAttribute('data-von'), bis: td.getAttribute('data-bis') } : null; };

    var heute = zeileFuer(tag);
    if (heute) {
      heute.classList.add('ist-heute');
      var marke = document.createElement('span');
      marke.className = 'heute-marke';
      marke.textContent = label('heute-label', 'Heute');
      heute.querySelector('th').appendChild(marke);
    }

    if (status) {
      var z = zeiten(heute);
      var satz = '';
      if (z && minuten >= zuMin(z.von) && minuten < zuMin(z.bis)) {
        satz = label('status-offen').replace('{bis}', z.bis);
        status.classList.add('is-offen');
      } else if (z && minuten < zuMin(z.von)) {
        satz = label('status-spaeter').replace('{von}', z.von);
      } else {
        for (var i = 1; i <= 7; i++) {
          var d = (tag + i) % 7;
          var n = zeiten(zeileFuer(d));
          if (n) {
            var name = i === 1 ? label('morgen-label', 'morgen') : zeileFuer(d).querySelector('th').firstChild.textContent.split(' ')[0].trim();
            satz = label('status-zu').replace('{tag}', name).replace('{von}', n.von);
            break;
          }
        }
      }
      if (satz) { status.textContent = satz; status.hidden = false; }
    }
  }

  /* 4. Anfrageformular: nur Prüfung, nichts wird gesendet oder gespeichert -- */
  var form = document.getElementById('anfrage-formular');
  if (form) {
    var meldung = document.getElementById('formular-meldung');
    var felder = Array.prototype.slice.call(form.querySelectorAll('input, select, textarea'));
    var pruefen = function (feld) {
      var fehler = document.getElementById(feld.id + '-fehler');
      var wert = feld.value.trim();
      if (feld.type !== 'email' && feld.tagName !== 'SELECT') feld.value = feld.value.replace(/^\s+/, '');
      var ok = feld.checkValidity() && (!feld.required || wert !== '');
      feld.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (fehler) fehler.textContent = ok ? '' : fehler.getAttribute('data-meldung');
      return ok;
    };
    felder.forEach(function (feld) {
      feld.addEventListener('blur', function () { if (feld.value !== '' || feld.getAttribute('aria-invalid') === 'true') pruefen(feld); });
      feld.addEventListener('input', function () { if (feld.getAttribute('aria-invalid') === 'true') pruefen(feld); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var erstesFalsches = null;
      felder.forEach(function (feld) { if (!pruefen(feld) && !erstesFalsches) erstesFalsches = feld; });
      meldung.hidden = false;
      if (erstesFalsches) {
        meldung.classList.add('is-fehler');
        var anzahl = felder.filter(function (f) { return f.getAttribute('aria-invalid') === 'true'; }).length;
        meldung.textContent = label('form-fehler').replace('{anzahl}', anzahl);
        erstesFalsches.focus();
        return;
      }
      meldung.classList.remove('is-fehler');
      meldung.textContent = label('form-demo');
      form.reset();
      felder.forEach(function (feld) { feld.removeAttribute('aria-invalid'); });
      meldung.focus();
    });
  }
})();
