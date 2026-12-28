# IdleOn Coach

Liest ein öffentliches Profil von [Idleon Toolbox](https://github.com/Morta1/IdleonToolbox) und zeigt, was du in IdleOn als Nächstes tun sollst.

## Einrichten

1. Neues öffentliches Repository `idleon-coach` anlegen.
2. „uploading an existing file“ wählen und den **Inhalt** dieses Ordners hineinziehen, auch den Ordner `.github`. Dann „Commit changes“.
3. Settings, Pages, bei „Source“ **GitHub Actions** wählen.
4. Actions, „Seite bauen“, „Run workflow“. Nach ein paar Minuten steht die Seite unter `https://DEINNAME.github.io/idleon-coach/`.

Das Profil steht in `config.json` und lässt sich auch auf der Seite unter Einstellungen wechseln.

## Wie die Seite aktuell bleibt

- Der Spielstand kommt über „Copy raw data“ aus Toolbox und „Aus Zwischenablage laden“ auf dieser Seite. Er bleibt im Browser gespeichert. Der direkte Abruf wird höchstens einmal am Tag versucht, weil Toolbox ihn für fremde Seiten derzeit ablehnt.
- Alle 6 Stunden holt GitHub die neueste Toolbox, testet sie mit zehn Profilen und baut die Seite neu. Besteht sie den Test nicht, bleibt die letzte gute Version (`toolbox-stand.txt`).
- GitHub schaltet Zeitpläne ab, wenn in einem Repository 60 Tage nichts passiert. Dann unter Actions wieder einschalten.

## Anpassen

- Neue Regel: in `src/rules/` ein Objekt `{ id, cat, run }` ergänzen. `run` bekommt Account, Charaktere und Werte und gibt Schritte mit `title`, `why`, `how`, `min`, `mode` und `nutzen` (1 bis 10) zurück. Stürzt eine Regel ab, laufen alle anderen weiter.
- Neue Kategorie: `src/config.js`
- Toolbox benennt Dateien um: nur `src/toolbox.js` anpassen.
- Texte der Tagesrunde: `src/rules/alerts.js`. Unbekannte neue Hinweise erscheinen von selbst auf Englisch.

Lokal: Toolbox nach `./toolbox` klonen, dann `npm ci`, `npm run vorbereiten`, `npm test`, `npm run build`.

## Lizenz

GPL-3.0, siehe `LICENSE`. Der Rechenkern stammt unverändert aus Idleon Toolbox von Morta1 (GPL-3.0) und wird beim Bauen eingebunden. Kein offizielles Angebot von Lavaflame2 oder Toolbox. Schriften: Baloo 2 und Figtree (SIL Open Font License).
