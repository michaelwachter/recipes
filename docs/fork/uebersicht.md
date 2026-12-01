# Tandoor-Fork: Überblick über die Codebasis

Stand: 1. Dezember 2026, Basis `develop` = Tandoor **2.7.8** + 2 Upstream-Commits (`b6f8e58`).
Dieses Dokument beschreibt, wie Tandoor aufgebaut ist, wie man es baut und testet und wo man ansetzen muss,
um Aussehen und Funktionen im Fork zu ändern. Es ist die Grundlage für die nächsten Schritte
(Tests, Paket-Updates, Aufräumen, Modern-Design, Video-Support).

---

## 1. Das große Bild

```
 Browser / PWA / kitshn-App
        │  HTTPS
        ▼
 nginx (Port 80)  ── /static, /media direkt ausliefern
        │
        ▼
 gunicorn (Unix-Socket) → Django 5.2  (Python 3.14 im Docker-Image)
        │   ├─ cookbook/        die eigentliche App (Modelle, API, Logik)
        │   ├─ recipes/         Projekt-Settings, URLs, Middleware
        │   └─ cookbook/static/vue3/   fertig gebautes Vue-Frontend (aus vue3/)
        ▼
 PostgreSQL (empfohlen; SQLite nur eingeschränkt)   optional: Redis (Cache), S3 (Medien)
```

* **Backend**: Ein einziges Django-Projekt (`recipes/`) mit einer einzigen App (`cookbook/`).
  Fast alles läuft über eine REST-API (Django REST Framework), die unter `/api/` hängt.
* **Frontend**: Eine Vue-3-Single-Page-App (`vue3/`), gebaut mit Vite. Django liefert nur eine
  HTML-Hülle (`cookbook/templates/frontend/tandoor.html` via `django-vite`) aus; alle Seiten rendert Vue.
* **Mobile**: Die kitshn-App spricht dieselbe REST-API (Token-Login), es gibt keine eigene Mobile-API.
  Jede API-Änderung im Fork muss also kompatibel zu kitshn bleiben.

## 2. Verzeichnisstruktur

| Pfad | Inhalt |
|---|---|
| `recipes/settings.py` | Alle Einstellungen, fast alles über Umgebungsvariablen (~120 Stück, siehe `docs/system/configuration.md`) |
| `recipes/urls.py` | Admin, allauth (`/accounts/`, `/_allauth/`), Plugins, dann `cookbook.urls` |
| `recipes/test_settings.py` | Settings für pytest (eigene Test-DB, weniger Middleware) |
| `cookbook/models.py` | Datenmodell (~45 Modelle, 1750 Zeilen) |
| `cookbook/serializer.py` | DRF-Serializer, Validierung, verschachteltes Schreiben (2540 Zeilen) |
| `cookbook/views/api.py` | Alle API-ViewSets (3540 Zeilen) |
| `cookbook/views/views.py` | Die wenigen Nicht-API-Views (Setup, Einladungen, Manifest, Service-Worker, Catch-All für Vue) |
| `cookbook/urls.py` | API-Router (≈55 Endpunkte) + Spezial-Endpunkte + Catch-All |
| `cookbook/helper/` | Fachlogik: Rechte (`permission_helper.py`), Spaces (`scope_middleware.py`), Suche (`recipe_search.py`), Einkaufsliste (`shopping_helper.py`), Zutaten-Parser, URL-Import, KI (`ai_helper.py`), Einheiten-Umrechnung, Automationen, Bildverarbeitung |
| `cookbook/integration/` | 26 Import/Export-Formate (Mealie, Paprika, Nextcloud, Chefkoch-ähnliche Seiten über `recipe-scrapers`, PDF-Export …) |
| `cookbook/provider/` | Externe Speicher für „Sync“ (Dropbox, Nextcloud/WebDAV, lokal) |
| `cookbook/connectors/` | Push von Einkaufslisten an Home Assistant |
| `cookbook/migrations/` | 243 Migrationen, letzte `0243_auto_20261018_1149` |
| `cookbook/tests/` | pytest-Tests (siehe Abschnitt 7) |
| `vue3/` | Frontend (Vite, Vue 3, Vuetify 3, Pinia, TypeScript) |
| `docs/` | Offizielle Upstream-Doku (mkdocs). Fork-Doku liegt in `docs/fork/` |
| `Dockerfile`, `boot.sh`, `http.d/` | Container-Image: nginx + gunicorn, Migrationen beim Start |
| `.github/workflows/` | CI, Docker-Build, CodeQL, Doku – **laufen im Fork nicht** (siehe 8.) |

## 3. Backend im Detail

### 3.1 Mandanten: Space → Household → User

Tandoor ist mandantenfähig. Ein **Space** ist ein komplett getrennter Datenbereich (eigene Rezepte,
Lebensmittel, Einheiten …). Ein Benutzer gehört über **UserSpace** zu einem oder mehreren Spaces,
genau einer ist aktiv. Innerhalb eines Space gruppiert ein **Household** Benutzer, die Essensplan und
Einkaufsliste teilen.

Die Trennung wird technisch durch [`django-scopes`](https://github.com/raphaelm/django-scopes) erzwungen:

* Fast jedes Modell hat `space = ForeignKey(Space)` und `objects = ScopedManager(space='space')`.
* `cookbook/helper/scope_middleware.py` ermittelt bei jedem Request den aktiven Space, setzt
  `request.space` und führt den Request in `with scope(space=...)` aus. Abfragen ohne aktiven Scope werfen
  `ScopeError`, so kann man nicht versehentlich fremde Daten lesen.
* Die Middleware entscheidet auch, welche Pfade ohne Login erreichbar sind (`NO_AUTH_VIEWS`), und
  authentifiziert API-Aufrufe per OAuth-/Session-Token (so meldet sich kitshn an).

### 3.2 Rechte

Rechte sind Django-Gruppen pro UserSpace: `guest` < `user` < `admin` (+ Space-Owner).
`cookbook/helper/permission_helper.py` enthält die DRF-Permission-Klassen (`CustomIsUser`,
`CustomIsOwner`, `CustomRecipePermission` …), die pro ViewSet kombiniert werden.
Rezepte können `private` sein (nur Ersteller + `shared`-Benutzer) und per **ShareLink** öffentlich geteilt werden.

### 3.3 API

* DRF-ViewSets in `cookbook/views/api.py`, registriert in `cookbook/urls.py`.
* Gemeinsame Bausteine: `StandardFilterModelViewSet`, `FuzzyFilterMixin` (Trigram-Suche),
  `TreeMixin` (Baumstrukturen für Keywords/Foods via `django-treebeard`), `MergeMixin` (Duplikate zusammenführen),
  `DeleteRelationMixing`.
* Schema: `drf-spectacular` erzeugt `/openapi/`; Doku unter `/docs/api/` (Redoc) und `/docs/swagger/`.
* **Verschachteltes Schreiben**: Ein Rezept wird inkl. Schritten, Zutaten, Lebensmitteln, Einheiten und Keywords
  in einem PATCH gespeichert (`drf-writable-nested`). Seit November 2026 verwirft der Serializer IDs aus
  fremden Spaces stillschweigend, statt sie zu verknüpfen (Sicherheits-Härtung upstream).
* Spezial-Endpunkte: URL-Import (`/api/recipe-from-source/`), KI-Import, Zutaten-Parser, Open-Data-Import,
  USDA-Nährwertsuche (FDC), Share-Links, Datei-Download.

### 3.4 Datenmodell (Kern)

```
Space ─┬─ UserSpace ── User ── UserPreference / SearchPreference
       ├─ Household
       ├─ Recipe ──< Step ──< Ingredient ──> Food ──> SupermarketCategory
       │    │            │          └──────> Unit
       │    │            └─ step_recipe (Rezept als Schritt)
       │    ├─< Keyword (Baum)          Food ──> recipe (Lebensmittel = Rezept)
       │    ├─< Property ──> PropertyType (Nährwerte etc.)
       │    ├─ CookLog / ViewLog / Comment
       │    └─ RecipeBook ──< RecipeBookEntry
       ├─ MealPlan ──> MealType, Recipe (oder nur Notiz)
       ├─ ShoppingList ──< ShoppingListEntry ──> Food, Unit, ShoppingListRecipe
       ├─ Supermarket ──< SupermarketCategoryRelation (Sortierung der Kategorien)
       ├─ UnitConversion, Automation, CustomFilter
       ├─ InventoryLocation ──< InventoryEntry (Vorrat) ──< InventoryLog
       └─ Storage/Sync/SyncLog, UserFile, InviteLink, ShareLink, AiProvider/AiLog, ConnectorConfig
```

Wichtige Eigenheiten:

* **Zeiten** am Rezept: `working_time`/`waiting_time` (Minuten), am Schritt `time`.
* **Portionen**: `servings` + freier Text `servings_text`; Zutatenmengen skalieren im Frontend.
* **Suche**: PostgreSQL-Volltext (`SearchVectorField` + GIN-Index) und Trigram; mit SQLite stark eingeschränkt.
* **Schritt-Text** ist Markdown mit Jinja-Platzhaltern für Zutaten (`{{ ingredients[0] }}`), gerendert in
  `cookbook/helper/template_helper.py` (Sandbox, Bleach-Filter gegen XSS).
* Der Fork fügt in PR #1 `video_url` an Recipe und Step hinzu (Migration 0244).

### 3.5 Authentifizierung

* `django-allauth` im **Headless-Modus** (`HEADLESS_ONLY = True`): Login/Registrierung rendert das Vue-Frontend
  (`/account/login` …), allauth liefert nur die API (`/_allauth/`). Klassische allauth-Seiten wie
  `account_login` existieren nicht mehr.
* Optional: Social Login (OIDC etc. über `SOCIAL_PROVIDERS`), LDAP, Remote-User-Header, MFA.
* API-Zugriff: Session (Browser), OAuth2-Token (`django-oauth-toolkit`, für kitshn/Skripte), allauth-Session-Token.

### 3.6 Optionale Bausteine

KI-Funktionen (`litellm`, beliebige Provider), Home-Assistant-Connector, Telegram-Bot, Nextcloud/Dropbox-Sync,
S3-Speicher, Redis-Cache, Prometheus-Metriken (`ENABLE_METRICS`), Plugins (`recipes/plugins/`, werden beim
Start geladen und können Routen in Backend und Frontend ergänzen). `stripe` und `frappe-client` stehen in den
Requirements, werden im Code aber nicht verwendet (nur vom gehosteten Angebot als Plugin).

## 4. Frontend im Detail (`vue3/`)

* **Stack**: Vue 3.5, Vuetify 3.13 (Material-Komponenten, Theme), Pinia (Stores), vue-router 5, vue-i18n 11,
  Vite 8, TypeScript 6, `mavon-editor` (Markdown), `vue-simple-calendar` (Essensplan), Workbox (PWA/Offline).
* **Einstieg**: `src/apps/tandoor/main.ts` (Router, Plugins) und `Tandoor.vue` (App-Rahmen, Navigation).
* **Seiten**: `src/pages/` (Start/Suche, Rezept, Essensplan, Einkaufsliste, Bücher, Import, Datenbank,
  Einstellungen, Vorrat …).
* **Generische Modell-Verwaltung**: `src/types/Models.ts` beschreibt ~40 Modelle (Felder, Tabellen-Spalten,
  Editor). `ModelListPage`/`ModelEditPage` + `components/model_editors/*` erzeugen daraus Listen und Formulare.
  Neue Felder an Modellen tauchen deshalb an mehreren Stellen auf (Serializer → OpenAPI-Client → Models.ts → Editor).
* **API-Client**: `src/openapi/` ist **generiert** (openapi-generator 7.19, Java nötig) aus `/openapi/`.
  Nach jeder API-Änderung neu erzeugen: `python scripts/generate_api_client.py` (siehe `docs/contribute/guidelines.md`).
  Nicht von Hand editieren, sonst gehen Änderungen beim nächsten Generieren verloren.
* **Stores**: `UserPreferenceStore` (Server-Einstellungen + *Geräte-Einstellungen* im localStorage),
  `ShoppingStore` (Offline-fähige Einkaufsliste mit Sync-Queue), `MealPlanStore`, `MessageStore`.
* **Theme/Design**: `src/vuetify.ts` definiert die Vuetify-Themes; Space-weite Farben/Logos kommen aus dem Backend
  (`get_theming_values`). Hier setzt das optionale Modern-Design an.
* **Übersetzungen**: `src/locales/*.json` (Weblate), Sprachen unter 25 % Abdeckung werden ausgeblendet.
* **Build**: `yarn build` schreibt nach `cookbook/static/vue3/` inkl. `manifest.json` für `django-vite`.

## 5. Lokale Entwicklung

```bash
# Backend
uv venv --python 3.14 venv && source venv/bin/activate
# Systempakete für python-ldap / xmlsec (Debian/Ubuntu):
#   libldap2-dev libsasl2-dev libxmlsec1-dev libxml2-dev libxslt1-dev pkg-config
pip install -r requirements.txt
export DATABASE_URL=postgres://postgres:postgres@localhost:5432/recipes SECRET_KEY=dev DEBUG=1
python manage.py migrate && python manage.py runserver

# Frontend (zweites Terminal)
cd vue3 && yarn install --frozen-lockfile
yarn dev          # Vite-Dev-Server auf :5173, Django bindet ihn bei DEBUG automatisch ein
yarn build        # Produktions-Build nach cookbook/static/vue3/
```

`vue3/` enthält sowohl `yarn.lock` als auch `package-lock.json`. Maßgeblich ist **yarn** (CI, Docker, `plugin.py`).

## 6. Build und Deployment

* **Docker**: `Dockerfile` baut auf `python:3.14-alpine3.24`, installiert Requirements ohne Dev-Pakete; das
  Frontend wird vorher (in CI) gebaut. `boot.sh` prüft Umgebungsvariablen, wartet auf die DB, führt
  `migrate` und `collectstatic` aus und startet nginx + gunicorn (über einen Unix-Socket).
* **Ohne Docker** (z. B. LXC wie bei uns, Tandoor 2.7.8 in LXC 107): gleiche Schritte manuell –
  Code aktualisieren, `pip install -r requirements.txt`, `yarn build`, `manage.py migrate`,
  `collectstatic`, Dienst neu starten. **Vor jedem Update ein Datenbank-Backup** (`pg_dump`).
* Migrationen laufen beim Start automatisch. Deshalb müssen Fork-Migrationen **rein additiv** sein
  (neue Felder mit Default/nullable, nichts löschen), damit ein Rückweg auf Upstream möglich bleibt.

## 7. Tests

### 7.1 Ausführen

```bash
service postgresql start   # oder eigener Postgres
export TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/recipes_test SECRET_KEY=test
pytest -o addopts="" -n 8                 # ~2 Minuten bei 8 Kernen
pytest -n 8                               # wie upstream, zusätzlich Coverage- und HTML-Report in docs/reports/
pytest cookbook/tests/api/test_api_recipe.py -k share   # gezielt
```

Fixtures in `cookbook/tests/conftest.py`: Clients pro Rolle und Space (`a_u` anonym, `g1_s1` Gast,
`u1_s1` User, `a1_s1` Admin in Space 1; `*_s2` in Space 2), Factories in `cookbook/tests/factories/`.
Die meisten API-Tests prüfen per `parametrize` die Rechte-Matrix aller Rollen.

### 7.2 Stand

| | Anzahl | Bemerkung |
|---|---|---|
| Backend-Testdateien | 66 | API (37), Helper/Importer (31), Views (2) |
| Backend-Tests | 1342 | **alle grün** nach diesem PR (vorher 44 rot) |
| Frontend-Tests | 24 | neu: Vitest (`cd vue3 && yarn test`), vorher gar keine |
| TypeScript-Check | 577 Fehler | `vue-tsc --noEmit -p tsconfig.app.json`, Build läuft trotzdem (Vite prüft keine Typen) |

### 7.3 Die 44 roten Tests

Upstream hat im Oktober/November 2026 viele Sicherheits-Härtungen gemacht und dabei Tests nicht nachgezogen –
aber auch echte Fehler eingebaut. Aufgeteilt:

**Echte Bugs (im Code behoben, alle führten zu HTTP 500 oder falschem Verhalten):**

1. `PUT /api/recipe/{id}/shopping/` (Rezept auf Einkaufsliste) stürzte immer ab – mit und ohne Zutatenliste.
   Wichtig für kitshn.
2. `bulk_create_entries` (Einkaufsliste aus Essensplan) stürzte ab, wenn keine Listen-IDs mitgeschickt wurden.
3. Eingeloggte Benutzer bekamen beim Öffnen eines Share-Links einen 500er.
4. `PATCH /api/user-preference/` mit verschachtelten Objekten (z. B. Standard-Mahlzeit) stürzte ab.
5. `PATCH /api/recipe-book-entry/` ohne `book` → KeyError.
6. Gäste konnten keine Koch-/Ansichts-Logs mehr anlegen (Prüfung verlangte Schreibrecht statt Leserecht).
7. `/setup/` stürzte ab, sobald ein Benutzer existierte (Verweis auf nicht mehr existierende allauth-Seite).
8. Abgelaufene/unbekannte Einladungslinks führten auf die (geschlossene) Registrierung; Einladungsprüfung im
   Signup-Adapter lief ohne Scope.

**Veraltete Tests (an beabsichtigtes Upstream-Verhalten angepasst):** Import-Logs sind nur noch für den
Ersteller sichtbar; fremde IDs in verschachtelten Daten werden verworfen statt mit 400 abgelehnt;
Auto-Essensplan zählt Start- und Enddatum mit; neue Signup-URLs (`/account/signup/`); Markdown-Zitate werden
jetzt korrekt gerendert; die Markdown-Hilfeseite verlangt Login.

Für 1 und 3 gibt es zusätzlich neue Regressionstests. Diese Fixes sind gute Kandidaten für einen PR an Upstream.

### 7.4 Was als Nächstes kommt (Test-PR)

* Erledigt: Frontend-Testsetup mit **Vitest** + `@vue/test-utils` (`vue3/vitest.config.ts`, Tests in
  `src/**/__tests__/*.spec.ts`) und erste Tests für `number_utils`, `model_utils`, `date_utils`, `logic_utils`.
  Befehle: `yarn test`, `yarn test:watch`, `yarn test:coverage`, `yarn type-check`.
* Als Nächstes: Tests für Stores (vor allem die Offline-Sync-Queue im `ShoppingStore`) und wichtige Komponenten.
* Optional ein Smoke-Test mit Playwright (Login → Rezept öffnen → auf Einkaufsliste).

## 8. CI

Alle Workflows in `.github/workflows/` haben `if: github.repository_owner == 'TandoorRecipes'` und laufen im
Fork daher **nicht**. Deshalb gibt es `.github/workflows/fork-ci.yml`: Backend-Tests mit Postgres-16-Service,
Vitest und `yarn build` bei jedem PR und Push auf `develop`, ohne Docker-Push und Benachrichtigungen.

## 9. Abhängigkeiten (Stand 1.12.2026)

**Python, große Sprünge (Risiko):**
Django 5.2.18 → **6.1.3**, django-treebeard 4.7 → **7.0**, gunicorn 26 → 27, pytubefix 10 → 11,
stripe 15 → 17 (ungenutzt, kann raus), pytest-cov 6 → 7.

**Python, klein:** lxml, Markdown, psycopg2-binary, python-dotenv, icalendar, pyyaml, django-allauth 65.23,
recipe-scrapers 15.14, django-scopes 2.2, boto3, python-ldap, django-auth-ldap 5.4, redis 8.2, litellm,
regex, pytest 9.2, pytest-django 4.14, flake8, yapf.

**npm, große Sprünge (Risiko):**
**Vuetify 3 → 4** (betrifft praktisch jede Komponente und das Modern-Design), TypeScript 6 → 7,
Font Awesome 6 → 7 (Icon-Namen), `@types/node` 24 → 26, jsdom 30 → 31, vue-simple-calendar 7.1 → 7.3 (gepinnt).

**npm, klein:** vue 3.5.46, vue-router 5.6, vue-i18n, vite 8.4, @vueuse/*, vue-tsc, @vitejs/plugin-vue.

Vorgehen: erst alle kleinen Updates in einem Rutsch (Tests + Build als Absicherung), danach die großen
einzeln (Django 6, Treebeard 7, Vuetify 4 jeweils eigener Commit/PR). Vuetify 4 sollte **nach** dem
Modern-Design-Branch kommen oder mit ihm abgestimmt werden, sonst gibt es doppelte Arbeit.

## 10. Parallele Arbeit und Reihenfolge

| Branch | Inhalt | Konfliktpotenzial |
|---|---|---|
| `feature/video-support` (PR #1) | `video_url` an Recipe/Step, Migration 0244, Player im Frontend | Serializer, Models.ts, RecipeView/StepView |
| Modern-Design (eigener Branch) | Optionales Theme pro Gerät | `vuetify.ts`, `Tandoor.vue`, Settings |
| `claude/project-thread-ej0pml` (dieser) | Doku, Bugfixes, Tests, Updates | `api.py`, `serializer.py`, `package.json`, `requirements.txt` |

Empfohlene Reihenfolge:

1. Dieser PR (Doku + Bugfixes) – berührt nur wenige Zeilen, mergt sauber vor oder nach PR #1.
2. Video-Support (PR #1) mergen.
3. Kleine Paket-Updates + Test-Setup.
4. Modern-Design.
5. Große Updates (Django 6, Vuetify 4) – nach dem Design, weil Vuetify 4 das Design direkt betrifft.
6. Aufräumen/Verschlanken (Abschnitt 11) – zuletzt, weil es viele Dateien berührt.

Beim späteren Abgleich mit Upstream: Migrationsnummern prüfen (Fork-Migration 0244 kann mit einer
Upstream-0244 kollidieren) und `src/openapi/` neu generieren statt Konflikte von Hand zu lösen.

## 11. Erste Kandidaten zum Verschlanken (nur Vorschlag, nichts entfernt)

Ziel: weniger Optionen, klare Standards. Vorschlag zum **Ausblenden** (Code bleibt, kein Datenverlust,
leicht rückgängig zu machen), Entfernen erst später und nur nach Bestätigung:

**Einstellungen, die man mit einem festen Standard ersetzen könnte**
* Benutzer: Navigationsfarbe/Textfarbe/Logo/„sticky“, Linkshänder-Modus, kJ statt kcal, Anzahl Dezimalstellen,
  Brüche an/aus, CSV-Trennzeichen/-Präfix, Auto-Sync-Intervall der Einkaufsliste, „Kommentare anzeigen“,
  Standardseite.
* Suche: die Such-Präferenzen (unaccent/icontains/istartswith/trigram/fulltext pro Feld, Trigram-Schwelle) →
  ein guter fester Standard.
* Geräte: Einkaufslisten-Debug, Infozeilen (erstellt von / Essensplan / Rezept), Wochennummern im Kalender.
* Space: eigenes Theme, eigene Logos, App-Name.

**Funktionen, die für einen einzelnen Haushalt selten gebraucht werden**
* Mehrere Spaces + Space-Limits, Households, Einladungslinks, Gruppen-Verwaltung (für 1–2 Personen unnötig).
* Externe Speicher/Sync (Dropbox, Nextcloud, lokal), Telegram-Bot, Home-Assistant-Connector.
* Vorrat/Inventar (Pantry, Lagerorte, Buchungen) – sofern nicht genutzt.
* 26 Import-Formate → auf die tatsächlich genutzten reduzieren (z. B. URL-Import, Mealie, Tandoor-Export).
* Automationen, Custom Filter, Unit-Conversions-Editor, Property-Editor, Open-Data-Import, USDA-Suche –
  Experten-Funktionen, könnten hinter einen „Erweitert“-Schalter.
* KI-Provider-Verwaltung, Access-Token-Verwaltung, Datenbank-Seite mit ~40 Modell-Listen → unter „Erweitert“.

Die genaue Liste erarbeiten wir als eigenen Schritt, mit Blick darauf, welche Funktionen ihr tatsächlich nutzt.

## 12. Upgrade-Anleitung (offener Punkt)

Falls Fork-Änderungen als PR an das offizielle Tandoor gehen, braucht der PR eine Anleitung, mit der
bestehende Installationen ohne Datenverlust aktualisieren: Backup (`pg_dump` + Medienordner), Update,
`migrate`, Prüfung, Rollback-Weg (Backup zurückspielen, da Django-Migrationen nicht immer rückwärts laufen).
