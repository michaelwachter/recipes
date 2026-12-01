# Umsetzung der Feature-Vorschau (Stand 1. Dezember 2026)

MeHe hat aus der Vorschau (27 Features, Artifact „Fork-Features“) diese Nummern gewählt:
1–17, 19, 21–23, 25–27. **Nicht gewählt:** 18, 20, 24.
Feature 1 (Modern-Design) baut der Design-Strang (PR #7). Alles andere steckt in diesen PRs, jeweils
eigener Branch direkt von `develop`. Sie lassen sich in beliebiger Reihenfolge mergen.

| PR | Branch | Inhalt | Features | Migration |
|----|--------|--------|----------|-----------|
| [#5](https://github.com/michaelwachter/recipes/pull/5) | `feature/sicherheitspaket` | 8 Upstream-Sicherheits-PRs, smilerz-Fixes, ReDoS, Markdown-`style`, Portionen ≥ 1, Einkaufslisten-Sync-Leck | 2–5 | – |
| [#6](https://github.com/michaelwachter/recipes/pull/6) | `feature/wartung` | Versionsanzeige per `git describe`, täglicher Upstream-Sync (Action) | 6, 27 | – |
| [#9](https://github.com/michaelwachter/recipes/pull/9) | `feature/kleine-verbesserungen` | Notiz unter der Zutat, Zeitangaben „1 Std. 30 Min.“, Speiseplan-Sortierung, Mehrfach-Löschen, Bewertung im Listing, Zeit-Badge + Sterne auf der Karte | 14, 15, 25, 26 | – |
| [#10](https://github.com/michaelwachter/recipes/pull/10) | `feature/mobil` | Einstellungen als Menü + Seite am Handy, Speiseplan als Agenda-Liste | (Teil von 13/22 der Vorschau) | – |
| [#11](https://github.com/michaelwachter/recipes/pull/11) | `feature/finden` | Such-Chips, Schnellfragen auf der Startseite, Zutatensuche, schnellere Suche, Endlos-Scrollen, „Passt dazu“ | 7–10 | – |
| [#12](https://github.com/michaelwachter/recipes/pull/12) | `feature/planen` | Rezepte auslosen, Regal „Diese Woche“, Zuletzt/Lange nicht gekocht, „Gekocht“ mit einem Tipp, Wartezeit pro Schritt | 11, 12, 13, 16 | `0243b_step_waiting_time` |
| [#13](https://github.com/michaelwachter/recipes/pull/13) | `feature/rezepte` | Foto zuschneiden (cropperjs), Markdown-Export (Upstream #4935) | 17, 19 | – |
| [#14](https://github.com/michaelwachter/recipes/pull/14) | `feature/einkaufen` | Notiz am Einkaufseintrag (Upstream #4718), Bring!-Connector (Upstream #4559) | 21, 22 | `0243c_shoppinglistentry_note`, `0243d_connectorconfig_bring` |
| [#15](https://github.com/michaelwachter/recipes/pull/15) | `feature/menue` | Menüpunkte pro Gerät ausblenden | 23 | – |

## Migrationen

Alle Fork-Migrationen hängen an `0243_auto_20261018_1149` und sind additiv:
`0243a` (Video, PR #1), `0243b` (Planen), `0243c` → `0243d` (Einkaufen).
Nach dem zweiten Merge gibt es zwei Enden. Dann auf `develop`:
`python manage.py makemigrations --merge` (erzeugt eine leere Merge-Migration), committen.
`python manage.py migrate --plan` meldet Konflikte. **Nicht** `makemigrations --check` nehmen:
das meldet auf `develop` schon jetzt eine fehlende Upstream-Migration (`CookLog.servings`).

## Bekannte Überschneidungen

- `RecipeCard.vue`: PR #9 (Badge + Sterne) und PR #7 (Design).
- `StartPage.vue`: PR #11 (Schnellfragen) und PR #12 (Regale), getrennte Stellen.
- `HorizontalRecipeWindow.vue`: PR #12 (neue Regale) und PR #7.
- Locale-Dateien: neue Schlüssel stehen alphabetisch einsortiert. Gleiche Schlüssel in zwei PRs
  (`NotCookedInAWhile`) sind identisch und lassen sich sauber mergen.

## Entscheidungen, die bei MeHe liegen

- **Bring!:** Connector ist aus, bis jemand ihn mit Bring!-Login und Listen-UUID anlegt.
- **Startseite:** PR #12 ersetzt die doppelten Regale (zweites Schlagwort- und Zufallsregal ab 25 Rezepten)
  durch „Zuletzt gekocht“ und „Lange nicht gekocht“.
- **Deploy:** nichts davon ist auf dem Server. Deploy nur nach OK.

## Lokale Entwicklung

- Postgres lokal, `recipes_dev` mit Demo-Space „Zuhause“ (8 deutsche Rezepte, Speiseplan, Bewertungen).
- Branches mit Migrationen auf eigener DB-Kopie testen (`pg_dump recipes_dev | psql recipes_<branch>`),
  damit andere Branches auf `recipes_dev` weiterlaufen.
- Nach jedem `yarn build` den Django-Server neu starten (django-vite cacht das Manifest).
- Tests: `pytest -o addopts="" -n 8`, Frontend: `cd vue3 && yarn vitest run && yarn vue-tsc --noEmit`.
