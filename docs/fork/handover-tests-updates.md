# HANDOVER – Fork-Überblick, Tests & Paket-Updates

Laufendes Übergabe-Protokoll dieses Arbeitsstrangs (Branch `claude/project-thread-ej0pml`).
Falls die Arbeit abbricht: hier steht, wo es weitergeht.

## Auftrag (MeHe, 2026-12-01)
1. Überblick über die Codebasis verschaffen und dokumentieren (PR 1 → `develop`)
2. Tests einführen/erweitern, wo sie fehlen; vorhandene Fehlschläge verstehen (PR 2)
3. Alle Pakete (Python + npm) auf neueste Versionen bringen (PR 3, erst nach Okay zum Überblick)
- Nicht auf den Server (LXC 107) deployen ohne Rückfrage.
- Parallel laufen: `feature/video-support` (PR #1) und ein Modern-Design-Branch. Konflikte vermeiden.

## Stand
- [x] Repo geklont, Test-Umgebung: Python 3.14 venv (`uv venv --python 3.14`), PostgreSQL 16 lokal,
      `apt install libldap2-dev libsasl2-dev libxmlsec1-dev libxml2-dev libxslt1-dev pkg-config` nötig für python-ldap/xmlsec
- [x] Frontend: `cd vue3 && yarn install --frozen-lockfile && yarn build` läuft (≈4 s, Vite 8)
- [x] Backend-Testlauf: 44 rot → analysiert, 8 echte Bugs gefixt, veraltete Tests angepasst, 1342 grün (Commit 008ee95)
- [x] docs/fork/uebersicht.md geschrieben
- [x] PR #2 (Doku + Bugfixes) geöffnet: https://github.com/michaelwachter/recipes/pull/2 , MeHe informiert (wartet auf Feedback zur Reihenfolge §10)
- [x] Vitest-Setup + 24 Frontend-Tests (`cd vue3 && yarn test`), `.github/workflows/fork-ci.yml` (auf PR #2 Branch)
- [ ] Weitere Frontend-Tests (Stores, Komponenten), evtl. Playwright-Smoke-Test
- [ ] Updates: erst kleine (Python+npm), dann Django 6 / treebeard 7 einzeln; Vuetify 4 erst nach Modern-Design

## Erkenntnisse bisher
- Upstream-CI (`.github/workflows/ci.yml`) läuft nur wenn `repository_owner == 'TandoorRecipes'` → im Fork läuft KEINE CI.
- Frontend-Tests: jetzt Vitest (vorher keine), `vue-tsc` meldet 577 Typfehler (Stand develop b6f8e58).
- vue3 enthält sowohl `yarn.lock` als auch `package-lock.json`; CI/Docker nutzen yarn.
- Tests laufen mit: `TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/recipes_test pytest -o addopts="" -n 8`

## Veraltete Pakete (Stand 2026-12-01)
Python (Major): Django 5.2.18→6.1.3, django-treebeard 4.7.1→7.0.3, gunicorn 26→27, pytubefix 10→11, stripe 15→17, pytest-cov 6→7.
Python (Minor/Patch): lxml, Markdown, psycopg2-binary, python-dotenv, icalendar, pyyaml, django-allauth 65.23, recipe-scrapers 15.14,
django-scopes 2.2, boto3, python-ldap, django-auth-ldap 5.4, redis 8.2, litellm 1.111, regex, pytest 9.2, pytest-django 4.14, flake8, yapf.
npm (Major): vuetify 3→4 (groß!), typescript 6→7, fontawesome 6→7, @types/node 24→26, jsdom 30→31, vue-simple-calendar 7.1→7.3 (gepinnt).
npm (Minor/Patch): vue, vue-router 5.6, vue-i18n, vite 8.4, @vueuse/*, vue-tsc, @vitejs/plugin-vue.

## Danach (Wunsch MeHe)
App aufräumen, schlanker und „opinionated“ machen (zu viele Optionen). Erst eine Liste
zum Entfernen/Verstecken vorlegen, NICHTS entfernen ohne Bestätigung.

## Offener Punkt: Upgrade-Anleitung (Wunsch MeHe)
Falls ein PR ans offizielle Tandoor geht: Upgrade-Anleitung ohne Datenverlust (Backup, Migrationen,
Rollback). Migrationen deshalb sauber halten: nur additive Änderungen, keine Datenlöschung, Nummerierung
beim Rebase auf Upstream prüfen.

## Entscheidungen
- Branch-Regel: nur `claude/project-thread-ej0pml` pushen → Doku+Bugfixes in einem PR; nach Merge Branch neu von develop starten für Tests/Updates.
- Veraltete Tests an Upstream-Absicht angepasst (Sicherheits-Härtung Nov 2026), echte Bugs im Code gefixt; Details docs/fork/uebersicht.md §7.3.

## Nächste Schritte
siehe „Stand“.

## Stand 01:50 Uhr (nach Worker-Neustart)
- Fork CI auf PR #2: grün (erster Lauf).
- Lokal vorbereitet, NICHT gepusht (Branch-Regel), Patches in Projektdateien `tests-updates/`:
  - `0001-…minor-patch-versions.patch`: alle kleinen Python/npm-Updates, Backend 1345 grün, Vitest grün, Build ok.
    vite bleibt auf ~8.3: vite 8.4/rolldown 1.3 bläht main-Chunk von 0,95 auf 2,1 MB (über PWA-Precache-Limit).
  - `0002-…Django-6.0-and-treebeard-7.patch`: Django 6.0.10 + treebeard 7.0.3, alle Tests grün, nur
    RemovedInTreebeard8Warnings. Django 6.1 blockiert durch django-prometheus 2.5.0 (<6.1).
- Upstream hat eine fehlende Migration (CookLog.servings, `makemigrations --check` schlägt an, auch auf Django 5.2).
  Nicht im Fork anlegen (würde mit Upstream-0244 kollidieren), auf Upstream warten oder upstream melden.
- `docs/fork/verschlanken.md`: Liste zum Verschlanken, wartet auf MeHes ✅/❌ pro Punkt.
- Noch offen: Vuetify 4 (nach Modern-Design), TypeScript 7, Font Awesome 7, gunicorn 27, pytubefix 11, pytest-cov 7, stripe/frappe-client entfernen.
