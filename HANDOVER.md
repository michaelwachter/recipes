# HANDOVER – Tandoor-Fork von MeHe

**Einstieg für eine neue Session / einen neuen Account:** Diese Datei lesen, dann `docs/fork/`
(auf den offenen PR-Branches, siehe unten). Stand: 1. Dezember 2026, ca. 01:40 Uhr MEZ.
Keine Zugangsdaten in diese Datei schreiben.

> **Stand 1.12.2026, ca. 09:30 MEZ:** Alle PRs (#1, #3–#15) sind in `develop` gemergt. Die Fork-Migrationen
> 0243a–0243d werden von `0243z_fork_merge` zusammengeführt. Backend 1.414 Tests, vitest 44, Build grün.
> **Noch nicht auf dem Server:** MeHe hat Merge + Deploy freigegeben (mit Snapshot vorher). Das Deploy wartet
> darauf, dass MeHes Computer verbunden ist, weil LXC 107 nur über Tailscale erreichbar ist. Ablauf:
> Snapshot von LXC 107, dann `/opt/tandoor/update.sh` auf `develop` (branches.txt anpassen), `migrate`.
> Django ist jetzt 6.0.10, neue Python-Pakete: `bring-api`; neues npm-Paket: `cropperjs`.

## Was ist das hier?

`michaelwachter/recipes` ist ein Fork von [Tandoor Recipes](https://github.com/TandoorRecipes/recipes)
(Basis 2.7.8, Default-Branch `develop`). Der Fork bekommt eigene Design- und Funktionsänderungen.
PRs gehen zuerst in den Fork (`develop`); ein PR an das offizielle Tandoor erst, wenn MeHe das will.

## Regeln und Wünsche von MeHe

- Immer **Deutsch** antworten und schreiben.
- **Mobile Browser zuerst** (Design und Bedienung).
- Fork bekommt Design- **und** Funktionsänderungen (z. B. Video-Support).
- Später: App **verschlanken / meinungsstärker** machen (zu viele Optionen). Erst eine Liste vorlegen,
  **nichts entfernen, bevor MeHe die Liste bestätigt hat**.
- Falls ein PR ans offizielle Tandoor geht: **Upgrade-Anleitung ohne Datenverlust** (Backup, Migrationen,
  Rollback). Migrationen deshalb rein additiv halten.
- README des Forks soll den Zweck des Forks erklären (eigener Commit, noch offen).
- **Vor jedem Deploy auf den Server fragen.** Destruktive Schritte (löschen, überschreiben, DB) nur nach
  ausdrücklicher Freigabe, die *nach* der Frage gegeben wurde.
- Lange Arbeiten: laufend ein HANDOVER.md pflegen, committen und pushen.
- Neue App-Funktionen vorher mit MeHe absprechen.

## Server (Produktion)

- Tandoor läuft auf Proxmox, **LXC 107** auf Host `pve`, erreichbar über Tailscale:
  https://tandoor.tailef2cc.ts.net
- Läuft **aus dem Fork**: `develop` + `feature/video-support` (Commit `e9fd131`, also noch mit der alten
  Migration `0244_recipe_video_url_step_video_url`).
- Im Container: `/opt/tandoor/update.sh`, `branches.txt`, `DEPLOY.md`, `HANDOVER.md` (Details zum Deploy dort).
- Backups: Proxmox-Snapshot `vor_fork_20261201_0119`, Datensicherung unter `/root/tandoor-backup` auf dem Host.
- Mobile App: kitshn (nutzt die REST-API, API-Änderungen müssen kompatibel bleiben).
- Alte Mealie-Instanz (LXC 106) ist gelöscht.

## Arbeitsstränge

### 1. Video-Support – PR #1 (`feature/video-support`)
https://github.com/michaelwachter/recipes/pull/1 · offen, wartet auf Review/Merge durch MeHe
- Feld `video_url` an Recipe und Step, Player (YouTube nocookie/Vimeo erst nach Klick, mp4/webm/mov direkt),
  Editor-Felder, Übersetzungen, 9 Tests.
- Migration heißt jetzt `0243a_recipe_video_url_step_video_url` mit `replaces = [('cookbook', '0244_…')]`.
  Auf dem Server reicht `python manage.py migrate` (alte 0244 wird erkannt, Schema bleibt unverändert).
- Ausführliche Übergabe: Projektdatei `video-support/HANDOVER.md` (Patch + Screenshots daneben).
- Offen: Merge, dann Deploy nur nach OK; optional Video-URL beim YouTube-Import automatisch setzen.

### 2. Überblick, Tests, Paket-Updates – PR #2 gemergt, PR #4 offen (`claude/project-thread-ej0pml`)
PR #2 (Doku, Bugfixes, Vitest, Fork-CI) am 1.12. 06:5x gemergt. Paket-Updates PR #4 (kleine Updates + Django 6.0.10 + treebeard 7) am 1.12. gemergt. Noch NICHT auf dem Server (Deploy nur nach OK, vorher Snapshot).
- `docs/fork/uebersicht.md`: Architektur, Datenmodell, API, Frontend, Build/Deploy, Tests, CI,
  veraltete Pakete, empfohlene Reihenfolge, erste Kandidaten zum Verschlanken.
- Testsuite grün: 44 rote Upstream-Tests analysiert, **8 echte Bugs gefixt** (u. a. „Rezept auf Einkaufsliste“
  per API immer 500, Share-Link für eingeloggte Nutzer 500), veraltete Tests angepasst → 1345 Tests grün.
- Vitest-Setup im Frontend (24 Tests, `cd vue3 && yarn test`), `.github/workflows/fork-ci.yml` (erste CI im Fork).
- Branch-Übergabe: `docs/fork/handover-tests-updates.md` auf diesem Branch.
- Fork CI grün. Vorschlag zum Verschlanken: `docs/fork/verschlanken.md` (wartet auf MeHes ✅/❌).
- Lokal getestet, als Patches in den Projektdateien `tests-updates/` (nach Merge von PR #2 als eigene PRs):
  kleine Updates (vite bleibt ~8.3 wegen Bundle-Größe) und Django 6.0.10 + treebeard 7 (alle Tests grün;
  Django 6.1 blockiert durch django-prometheus). Vuetify 4 erst nach dem Modern-Design.

### 3. Analyse anderer Forks + Umsetzung der Feature-Vorschau – PR #3 und PRs #5, #6, #9–#15
- PR #3 (`claude/project-thread-qlp234`): `docs/fork/fork-analyse.md` (Forks + Upstream-PRs) und
  `docs/fork/feature-umsetzung.md` (welche PRs welches Feature bringen, Migrationsplan, Überschneidungen).
- MeHe hat 24 von 27 Features gewählt (nicht 18, 20, 24). Umgesetzt in 9 PRs, alle von `develop`, alle Tests grün:
  #5 Sicherheit, #6 Wartung/Upstream-Sync, #9 Kleine Verbesserungen, #10 Mobil, #11 Finden, #12 Planen,
  #13 Rezepte, #14 Einkaufen, #15 Menüpunkte. Nichts davon ist auf dem Server.
- Fork-Migrationen: `0243b` (#12), `0243c`/`0243d` (#14), neben `0243a` (#1). Nach dem Mergen eine
  Merge-Migration anlegen (Details in `feature-umsetzung.md`).

### 4. Optionales Modern-Design – Branch `feature/modern-design`
- Feature 1 aus der Feature-Auswahl. Modernes Theme als **eigene Datei** (`vue3/src/assets/modern_design.css`
  + `vue3/src/utils/modern_design.ts`), **pro Gerät** per Schalter in Einstellungen → Kosmetisch.
  Standard-Design bleibt unverändert, keine DB-/API-Änderung.
- Fokus mobiler Browser (iOS Safari, Android Chrome): Input-Zoom, Safe Areas, iOS-26-Toolbarfarbe, theme-color,
  Touch-Ziele, reduzierte Bewegung. Details, Recherche und Screenshots: `docs/fork/modern-design.md`.
- Andere Features (2, 3, 4 …) baut ein eigener Strang; sie müssen in beiden Designs funktionieren.
  Modern-spezifisches Styling gehört unter `.tandoor-modern` in die Theme-Datei.
- Lokal getestet: `yarn build` ok, Screenshots hell/dunkel/mobil/desktop. Noch nicht auf echten Geräten geprüft.

## Empfohlene Reihenfolge

1. PR #2 (Doku + Bugfixes) und PR #3 (nur Doku) mergen – konfliktfrei.
2. PR #1 (Video-Support) mergen, dann (nach OK) auf den Server.
3. Kleine Paket-Updates + weitere Tests.
4. Modern-Design.
5. Große Updates (Django 6, Vuetify 4).
6. Verschlanken (Liste vorher bestätigen lassen).
7. README-Zweck des Forks; ggf. Upstream-PRs (die 8 Bugfixes sind gute Kandidaten) mit Upgrade-Anleitung.

## Wichtige technische Hinweise

- Tests lokal: Python 3.14, PostgreSQL 16,
  `TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/recipes_test SECRET_KEY=test pytest -o addopts="" -n 8`.
  Für `python-ldap`/`xmlsec`: `libldap2-dev libsasl2-dev libxmlsec1-dev libxml2-dev libxslt1-dev pkg-config`.
- Frontend: `cd vue3 && yarn install --frozen-lockfile && yarn build` (yarn ist maßgeblich, nicht npm).
- Upstream-Workflows laufen im Fork nicht (`repository_owner == 'TandoorRecipes'`).
- `vue3/src/openapi/` ist generiert; nach API-Änderungen neu erzeugen (`scripts/generate_api_client.py`).
- Beim Abgleich mit Upstream Migrationsnummern prüfen (Fork nutzt `0243a`).
- GitHub: MeHe (`meeheee`) ist kein Collaborator im Fork, Review-Anfragen schlagen fehl; PRs werden ihm zugewiesen.
