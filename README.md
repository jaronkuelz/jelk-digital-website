# JELK Digital – Website

- Öffentlich unter https://jelkdigital.de über GitHub Pages (Branch `main`, Ordner `/`), ohne Passwortschutz.
- Der alte Webspace (jelk.kiterunner.net) leitet per 301 auf jelkdigital.de um (`.github/workflows/upload.yml` lädt dort nur noch eine `.htaccess` hoch).
- `alt/` (nur Backups und Bausteine) ist über GitHub Pages erreichbar.
- Impressum und Datenschutz stehen in `index.html` (Hosting: GitHub Pages, Domain + Mail: Variomedia).
- Anfragen laufen über den Tally-Fragebogen https://tally.so/r/RW4P9l (Knopf „Kostenlose Vorschau“ im Startbereich, „Zum Formular“ im Preis-Kasten, Kachel im Kontakt-Bereich). Kontakt sonst nur per E-Mail; WhatsApp und Telefon sind nicht mehr auf der Seite (Telefon nur noch in Impressum und Datenschutz).
- Beispiele: große Namen in der Liste `#namen` in `index.html`. Die Namen sind die Stile (Gemütlich, Traditionell …). Beim Drüberfahren mit der Maus (am Handy: Antippen) wird ein Name größer und links/rechts erscheinen Ausschnitte (`.blicke`, gleiche Reihenfolge wie die Namen). Aufnahmen: `bilder/beispiel-*.jpg`, `-handy.jpg` und `-ausschnitt.jpg`, bei Änderungen am Beispiel neu aufnehmen.
- Handy und Tablet: Menü mit drei Strichen (`#menue`, `schalteMenue`), alle Handy-Anpassungen stehen am Ende des CSS unter „Nur Handy“. Der große Satz (`.aussage`) ist am Handy ausgeblendet, dafür gibt es dort das Foto `.stimmung`; hinter den Stilnamen liegt am Handy das Foto des gewählten Stils (`.hinter`, `bilder/hinter-*.jpg`).
- Weiches Scrollen mit dem Mausrad: Stärke über `NACHGLEITEN` im Script.
  - Elegant = `beispiele/elegant/` (Noctelle, eigene Schriften und Bilder, Bildnachweis in `bilder/BILDNACHWEIS.md`).
  - Gemütlich = `beispiele/gemuetlich/` (Café Milchmond, Stil „Gemütlich“, eigene Schriften und Bilder, Bildnachweis in `bilder/BILDNACHWEIS.md`; Bilder mit `-klein.jpg` sind Handy-Fassungen).
  - Traditionell = `beispiele/traditionell/` (Gasthaus Ellernbrook, Stil „Traditionell“, mit Impressum- und Datenschutz-Platzhalterseiten, eigene Schriften und Bilder, Bildnachweis in `bilder/BILDNACHWEIS.md`; `hero-mobil.jpg` ist der Handy-Ausschnitt).
  - Frech = `beispiele/frech/` (Smash Rakete, Stil „Frech“, Burgerladen mit Bestellung per Telefon, Impressum- und Datenschutz-Platzhalterseiten, eigene Schriften und Bilder, Bildnachweis in `bilder/BILDNACHWEIS.md`; `hero-burger-maske.png` ist die Freisteller-Maske zum Hero-Foto).
  - Klar = `beispiele/klar/` (Elektro Hollerbeck, Stil „Klar“, Elektro-Meisterbetrieb mit Anfrageformular nur als Vorschau, Impressum- und Datenschutz-Platzhalterseiten, eigene Schriften und Bilder, Bildnachweis in `bilder/BILDNACHWEIS.md`; Bilder mit `-800.jpg` sind Handy-Fassungen).
  - Die früheren Beispiele (Café Morgenrot, Trattoria Lume, Saison) wurden im Dezember 2026 gelöscht; sie stehen noch in der Git-Historie.
- Startbereich: 3D-Laptop (nur CSS und SVG, `.laptop-3d`: Drehung über `rotateX`/`rotateY`, Größe über `--b`, `--h`, `--t`) mit `bilder/beispiel-elegant.jpg` auf dem Bildschirm. Klappt beim Laden auf, beim Runterscrollen zu (`klappeLaptop`) und neigt sich leicht mit der Maus.
