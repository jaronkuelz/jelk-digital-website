/*
  Einfache Passwortsperre für die Website.
  Das ist nur ein Sichtschutz, kein echter Schutz: Wer sich auskennt, kommt trotzdem an den Inhalt.

  Passwort ändern: unten bei PASSWORT eintragen.
  Sperre wieder entfernen: diese Datei löschen und in den HTML-Seiten die Zeile
  <script src="/passwort.js"></script> entfernen.
*/
(function () {
  var PASSWORT = '15432';
  var SCHLUESSEL = 'jelk-zugang';

  // Wer das Passwort in diesem Browser schon einmal eingegeben hat, muss es nicht erneut tun.
  try { if (localStorage.getItem(SCHLUESSEL) === 'ja') return; } catch (e) {}

  var root = document.documentElement;
  root.style.visibility = 'hidden';
  root.style.overflow = 'hidden';

  function zeigen() {
    var box = document.createElement('div');
    box.setAttribute('style', 'visibility:visible;position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px;background:#111;color:#f5f1e8;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;');
    box.innerHTML =
      '<form style="width:100%;max-width:340px;text-align:center">' +
        '<div style="font-size:1.6rem;letter-spacing:0.12em;margin-bottom:8px">JELK.</div>' +
        '<p style="margin:0 0 24px;color:#b5ae9f;font-size:0.95rem">Diese Website ist noch nicht öffentlich.</p>' +
        '<input type="password" inputmode="numeric" autocomplete="off" placeholder="Passwort" aria-label="Passwort" style="width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid #444;border-radius:8px;background:#1b1b1b;color:#f5f1e8;font-size:1rem;outline:none">' +
        '<button type="submit" style="margin-top:12px;width:100%;padding:12px;border:0;border-radius:8px;background:#d4b06a;color:#111;font-size:1rem;font-weight:600;cursor:pointer">Öffnen</button>' +
        '<p data-fehler style="margin:12px 0 0;min-height:1.2em;color:#e07a6a;font-size:0.9rem"></p>' +
      '</form>';
    document.body.appendChild(box);

    var form = box.querySelector('form');
    var feld = box.querySelector('input');
    var fehler = box.querySelector('[data-fehler]');
    feld.focus();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (feld.value.trim() === PASSWORT) {
        try { localStorage.setItem(SCHLUESSEL, 'ja'); } catch (err) {}
        box.remove();
        root.style.visibility = '';
        root.style.overflow = '';
      } else {
        fehler.textContent = 'Falsches Passwort.';
        feld.value = '';
        feld.focus();
      }
    });
  }

  if (document.body) zeigen();
  else document.addEventListener('DOMContentLoaded', zeigen);
})();
