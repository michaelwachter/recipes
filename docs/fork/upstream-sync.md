# Abgleich mit dem offiziellen Tandoor

Der Workflow `.github/workflows/upstream-sync.yml` schaut täglich (05:23 UTC), ob es eine neue
Tandoor-Version gibt, die noch nicht in `develop` steckt. Er lässt sich auch von Hand starten
(Actions → „Upstream-Abgleich“ → „Run workflow“).

- **Kein Konflikt, Prüfungen grün:** Branch `sync/upstream-<version>` und ein Pull Request nach `develop`.
- **Konflikte oder rote Prüfungen:** ein Issue mit den betroffenen Dateien bzw. dem Link zum Lauf.
- Es wird nie automatisch gemergt oder auf den Server deployt.

Einmalig nötig: Repository → Settings → Actions → General → „Allow GitHub Actions to create and
approve pull requests“ einschalten, sonst darf der Workflow keinen PR anlegen.

## Konflikte von Hand lösen

1. `git fetch https://github.com/TandoorRecipes/recipes.git 'refs/tags/*:refs/tags/upstream/*'`
2. `git checkout -b sync/upstream-<version> origin/develop && git merge upstream/<version>`
3. **Migrationen:** Fork-Migrationen heißen `0243a_…`, `0243b_…` usw. Bringt Upstream eigene neue
   Migrationen (z. B. `0244_…`), muss die erste Fork-Migration danach einsortiert werden:
   ihre `dependencies` auf die letzte Upstream-Migration zeigen lassen. Bereits eingespielte
   Datenbanken behalten ihren Stand, weil sich nur die Reihenfolge, nicht der Inhalt ändert.
   Prüfen mit `python manage.py migrate --plan` (bricht bei zwei Migrations-Enden ab).
4. **Übersetzungen** (`vue3/src/locales/*.json`): Upstream-Datei nehmen, dann die Fork-Schlüssel wieder ergänzen.
5. Tests: `pytest -o addopts="" -n 8`, Frontend: `cd vue3 && yarn build`.

## Versionsanzeige

`version.py` meldet für den Fork die nächstgelegene Upstream-Version plus eigene Commits
(z. B. `2.7.8-31-gabc1234`) und verlinkt auf das Repository, aus dem gebaut wurde
(übernommen aus marcherschel/recipes). Zu sehen unter Einstellungen → System.
