# Analyse: Was andere Tandoor-Forks umsetzen

Stand: 1. Dezember 2026. Basis: Upstream `TandoorRecipes/recipes`, Branch `develop` (Stand 2.7.8, Commit `b6f8e58`).

## Vorgehen

- Liste der aktiven Forks (letztes Jahr, nach letzter Aktualisierung) von der GitHub-Fork-Seite, 124 Forks ohne unseren eigenen.
- Alle Branches jedes Forks per `git fetch` geholt und lokal gezählt, wie viele Commits **nicht** in Upstream enthalten sind (ohne Merge-Commits).
- Forks ohne eigene Commits ignoriert. Ranking nach eigenen Commits seit 1. September 2026.
- Für die interessantesten Commits per Test-Cherry-Pick auf unser `develop` geprüft, ob sie sich direkt übernehmen lassen.

| Rang | Fork | Eigene Commits (seit Sept.) | Letzter Commit | Branch |
|---|---|---|---|---|
| 1 | [smilerz/recipes](https://github.com/smilerz/recipes) | 463 (249) | 30.11.2026 | `preview` |
| 2 | [Alex-Delaveau/recipes](https://github.com/Alex-Delaveau/recipes) | 140 (140) | 21.10.2026 | `main` |
| 3 | [DSchreyer/recipes](https://github.com/DSchreyer/recipes) | 110 (110) | 27.11.2026 | `main` |
| 4 | [noahpetrie/recipes](https://github.com/noahpetrie/recipes) | 88 (88) | 29.11.2026 | `home` |
| 5 | [silasg/recipes](https://github.com/silasg/recipes) | 55 (wenige, aber laufend synchron mit Upstream) | 29.11.2026 | `fork/default-unit` |

Knapp dahinter, aber thematisch interessant: [marcherschel/recipes](https://github.com/marcherschel/recipes) (Single-Tenant-Modus), [dr-froehlich/recipes](https://github.com/dr-froehlich/recipes) (Arbeits-/Wartezeit pro Schritt), [KingHacker9000/recipes](https://github.com/KingHacker9000/recipes) (Agent-/MCP-API für den Essensplan). Keiner der Forks hat Video-Unterstützung wie in unserem PR #1.

## 1. smilerz/recipes (`preview`)

**Wer:** smilerz ist mit über 1.000 Commits der zweitgrößte Upstream-Beitragende. `preview` ist eine Art Vorschau-Linie mit eigenem CI, Codecov, Mutation-Testing und Dependabot-Automatik. Basis ist Upstream vom Juli 2026, seitdem stark abgezweigt (813 geänderte Dateien, 18 Migrationen, darunter eine neu gesquashte `0001_squashed_0227`).

**Was umgesetzt ist:**
- *Mobil:* Essensplan zeigt auf Handys eine Tagesliste statt Kalenderraster; Einstellungen auf Handys als zwei Bildschirme (Menü, dann Seite); Essensplan-Einstellungen in einer Schublade; viele Fixes für abgeschnittene Titel, Tabellen und Dialoge auf kleinen Bildschirmen.
- *Startseite/Suche:* konfigurierbare Startseiten-Abschnitte, überarbeitete Suche mit gespeicherten Filtern (CustomFilter v2), stabiler Zufallsmodus, Sortierung wird gemerkt, Batch-Aktionen (zum Essensplan, ins Buch, Export).
- *Rezepte:* Bild-Zuschnitt und mehrere Bilder pro Rezept, Kochzeit auf der Kartenvorschau, Unterrezepte als eigener Essensplan-Eintrag, Skalierungsfaktor für eingebettete Unterrezepte.
- *Vorrat:* komplette Pantry-/Inventar-Funktion mit Haltbarkeit, Gefrierfach, „Use up“ und „Stock up“.
- *Sicherheit/Fehler:* `<style>` im Markdown-Filter nicht mehr erlaubt, private Rezepte bleiben in Essensplänen, Einkaufslisten und Büchern privat, IDs aus anderen Spaces können über Batch-Endpunkte nicht mehr geschrieben werden, ReDoS-Regex im Zutatenparser entschärft, keine internen Fehlertexte mehr bei KI-Fehlern, Portionen unter 1 werden abgelehnt.
- *Qualität:* sehr gründlich. Fast jeder Commit hat Tests, ausführliche Commit-Nachrichten, CI verlangt 80 % Abdeckung der geänderten Zeilen, Mutation-Tests.

**Übernahme:** Nur 1 von 16 getesteten Commits ließ sich direkt cherry-picken (der KI-Fehlertext-Fix). Der Rest kollidiert, weil `preview` zu weit vom Upstream entfernt ist. Ganz auf `preview` umsteigen ginge nur einseitig (eigene Migrationskette), das empfehle ich nicht.

## 2. Alex-Delaveau/recipes (`main`)

**Wer:** Ein französischer Haushalts-Fork, fast komplett von Claude gebaut (138 von 139 Commits), mit Meilenstein-Plänen, Entscheidungen und Screenshots in `docs/fork/` (1.929 Dateien, überwiegend Doku/Screenshots).

**Was umgesetzt ist:**
- Eigene Django-App `kitchen/` mit eigenen Migrationen, statt Änderungen an `cookbook/`-Modellen. Dadurch kaum Konflikte mit Upstream.
- „Rezepte ziehen“: X zufällige Rezepte auslosen, einzeln ersetzen, dann in Essensplan (eins pro Tag) und Einkaufsliste übernehmen.
- Startseite „diese Woche zuerst“ mit Regalen (z. B. schnelle Rezepte, lange nicht gekocht), Seite „Alle Rezepte“ mit Buchstabenleiste.
- Lebensmittelpreise, geschätzter Rezept- und Einkaufspreis, Abgleich nach dem Einkauf.
- Foto-Zuschnitt beim Import (Ziehen, Zoomen, Seitenverhältnisse).
- Aufräum-Werkzeuge für Lebensmittel: Duplikate zusammenführen, Importreste umbenennen.
- Französischer Zutatenparser verbessert.

**Qualität:** Gut dokumentiert, Playwright-Journey-Tests, aber sehr Haushalts-spezifisch und französischsprachig.

## 3. DSchreyer/recipes (`main`)

**Wer:** Ein deutschsprachiger Haushalts-Fork, Basis Upstream 2.7.8 (24.11.2026), also sehr aktuell und nah an unserem Stand. 104 geänderte Dateien.

**Was umgesetzt ist:**
- *Startseite:* „Heute geplant“ mit Kochprotokoll per Tipp, Schnellfragen wie „bis 20 Min“, „bis 30 Min“, „schnell und gut“.
- *Suche:* Chip-Leiste für Sortierung, Bewertung, Arbeitszeit und Stichwörter; aktive Chips sagen, was sie filtern und wie man sie entfernt; Endlos-Scrollen statt Seiten; Suche über Zutaten-Namen; Suche von 5,5 s auf 1,1 s beschleunigt.
- *Bewertungen:* Viertelsterne (Migration `0244`), Sterne auf Karten, Kochhistorie mit Bewertung.
- *Rezeptseite:* Block „Passt dazu“ mit ähnlichen Rezepten.
- *KI-Import als Plugin* (`recipes/plugins/ai_import`): Rezept aus einem Satz („Wunsch“) oder einer Website, mit Vorschau.
- *Kochbücher:* Fotocover, kompakte Kacheln.
- Anbindung an SparkyFitness (Ernährungstagebuch).

**Qualität:** Gute, kleine Commits, einige Tests. Kleiner Makel: kompilierte `__pycache__`-Dateien sind mit eingecheckt.

## 4. noahpetrie/recipes (`home`)

**Wer:** Ein Haushalts-Fork auf Basis 2.7.8, stark an Mealie und Grocy angelehnt. Notizen in `HOME.md`.

**Was umgesetzt ist:**
- *Modernes Design („home theme“):* Systemschrift, weichere Ecken, feine Linien statt schwerer Schatten, Pill-Navigation, ruhigere Kopfzeilen, Tabellen und Kacheln. Wichtig: Fast das ganze Styling liegt in **einer** Datei `vue3/src/home-theme.css` plus `vuetify.ts`, damit Upstream-Merges einfach bleiben.
- Seitenleiste lässt sich auf Icons einklappen, Cmd+K-Befehlsmenü (Seiten, Rezepte, Vorrat, Bücher), Cmd+S zum Speichern.
- Essensplan auf der Startseite mit Drag and Drop zwischen Tagen, „Ich bin unterwegs“-Tage.
- „Ready to Cook“ (was kann ich mit dem Vorrat kochen), Ausrüstung pro Rezept, Herkunft (Land/Region) mit Karte.
- Vorrat mit Barcode-Scan, Kassenbon-Import, Sprachsteuerung, Nachkaufvorschläge; automatische USDA-Nährwerte.
- Browser-Erweiterung zum Speichern von Rezepten.
- Inventarliste von ca. 1.500 auf ca. 20 Datenbankabfragen pro Seite reduziert.

**Qualität:** Viele Funktionen, aber kaum Tests (3 Testdateien) und 9 eigene Migrationen ab `0243` in `cookbook`.

## 5. silasg/recipes (`fork/default-unit`)

**Wer:** Ein kleiner, sauber gepflegter Fork, der genau eine Funktion ergänzt und regelmäßig mit Upstream synchronisiert wird (`sync/upstream-2.6.15` bis `sync/upstream-2.7.8`).

**Was umgesetzt ist:**
- Standard-Einheit pro Space für Nährwertberechnungen.
- **Automatischer Upstream-Sync:** GitHub-Workflow erkennt neue Upstream-Releases täglich, dazu ein Claude-Skill, der den Sync macht und Migrationen prüft (`makemigrations --check`).
- Eigene Migration als `0234a_fork_...` benannt, damit sie sich sauber in die Upstream-Kette einreiht.
- Docker-Build-Workflow für eigene `fork/*`-Tags.
- Werkzeuge für Space-Export/-Import über die API mit Docker-basiertem End-to-End-Test.
- Importer für ZEIT-Wochenmarkt- und Instagram-Rezepte.

**Qualität:** Klein, ordentlich getestet, gut dokumentiert.

## Pull Requests im Original (TandoorRecipes/recipes)

Stand 1.12.2026: 73 offene PRs, dazu die 50 zuletzt ohne Merge geschlossenen. Ausgewertet nach Nutzen für unseren Fork.

**Was auffällt:**
- Viele kleine Fixes von Außenstehenden bleiben monatelang offen. Für unseren Fork lassen sie sich leicht übernehmen.
- Die großen Umbauten von smilerz (Startseiten-Abschnitte #4596, neue Suche #4615, Fotos #4602, Zutaten-Kontextmenü #4601, Hierarchie-Editor #4597, Vitest #4595) wurden im April ohne Merge geschlossen. Daraus ist sein `preview`-Fork entstanden.
- Der Maintainer lehnt zusätzliche Komplexität ab, z. B. „Essensplan-Eintrag erledigt“ (#4822) und zwei feste Schalter zum Ausblenden von Essensplan/Einkauf (#4875, er will die Navigation später flexibel konfigurierbar machen). Für unser Ziel „schlanker und meinungsstärker“ sind solche Ideen trotzdem interessant.

**Sicherheit und Stabilität (für ein gemeinsames Fix-Paket):**
| PR | Inhalt |
|---|---|
| [#4948](https://github.com/TandoorRecipes/recipes/pull/4948) | Freigabelink-Limit ließ sich umgehen (GHSA-qp54-v26h-9fr8) |
| [#4951](https://github.com/TandoorRecipes/recipes/pull/4951) | Einmal-Einladung konnte doppelt eingelöst werden (GHSA-hrfg-24pr-8p7f) |
| [#4925](https://github.com/TandoorRecipes/recipes/pull/4925) | Rezeptbild ersetzen nach Löschen klappte nicht |
| [#4944](https://github.com/TandoorRecipes/recipes/pull/4944), [#4923](https://github.com/TandoorRecipes/recipes/pull/4923) | Abstürze beim Hinzufügen zur Einkaufsliste |
| [#4967](https://github.com/TandoorRecipes/recipes/pull/4967), [#4954](https://github.com/TandoorRecipes/recipes/pull/4954), [#4947](https://github.com/TandoorRecipes/recipes/pull/4947) | 500er bei Einstellungen, `random=false`, leeren verschachtelten Feldern |

**Funktionen mit Nutzen für uns:**
| PR | Inhalt |
|---|---|
| [#4704](https://github.com/TandoorRecipes/recipes/pull/4704) | Zutaten-Notizen direkt sichtbar statt Tooltip (gut fürs Handy) |
| [#4810](https://github.com/TandoorRecipes/recipes/pull/4810) | Zeiten als Stunden und Minuten |
| [#4670](https://github.com/TandoorRecipes/recipes/pull/4670) | Startseiten-Essensplan nach Mahlzeit-Uhrzeit sortiert |
| [#4527](https://github.com/TandoorRecipes/recipes/pull/4527) | Mehrere Essensplan-Einträge auf einmal löschen |
| [#4718](https://github.com/TandoorRecipes/recipes/pull/4718) | Notiz pro Einkaufslisten-Eintrag |
| [#4935](https://github.com/TandoorRecipes/recipes/pull/4935) | Export als lesbare Markdown-Dateien |
| [#4559](https://github.com/TandoorRecipes/recipes/pull/4559) | Einkaufsliste an Bring! übertragen |
| [#4942](https://github.com/TandoorRecipes/recipes/pull/4942), [#4800](https://github.com/TandoorRecipes/recipes/pull/4800) | Alle (LDAP/Social-)Nutzer in einen festen Space |
| [#4875](https://github.com/TandoorRecipes/recipes/pull/4875) (abgelehnt) | Essensplan/Einkauf ausblendbar, Ausgangspunkt fürs Verschlanken |

Die Feature-Kandidaten aus Forks und PRs sind als nummerierte Vorschau zum Auswählen aufbereitet (Artifact-Seite, Link im Projekt-Thread).

## Was wir lernen können

1. **Fork-Änderungen vom Upstream-Code trennen.** Die Forks, die leicht mit Upstream mitziehen (silasg, Alex-Delaveau, DSchreyer, noahpetrie beim Theme), legen ihre Änderungen in eigene Dateien: eine eigene Django-App bzw. ein Plugin mit eigenen Migrationen, oder eine einzelne CSS-Datei. Für uns heißt das:
   - Das moderne Design als eine Datei (z. B. `vue3/src/modern-theme.css`) plus Vuetify-Theme, per Klasse auf `<html>` ein- und ausschaltbar. Genau das Muster von noahpetrie.
   - Neue eigene Modelle künftig lieber in einer eigenen App. Für das Video-Feld ist das nicht nötig, aber:
2. **Migrationsnummer 0244 kollidiert praktisch sicher.** DSchreyer, noahpetrie und smilerz haben alle schon eigene `0243`/`0244`. Upstream wird die nächste Nummer ebenfalls `0244` nennen. Empfehlung: unsere Video-Migration vor dem Merge in `0243a_fork_video_url` umbenennen (Muster von silasg) und beim nächsten Upstream-Sync mit `makemigrations --check` prüfen.
3. **Upstream-Sync automatisieren.** silasgs Workflow (täglich neue Upstream-Releases erkennen, Sync-Branch bauen, Migrationen prüfen) passt gut zu unserem Ziel, mit Upstream aktuell zu bleiben.
4. **Mobil zuerst:** smilerz hat genau unsere Zielplattform verbessert (Essensplan als Tagesliste auf Handys, Einstellungen in zwei Schritten). Die Ideen sind gut, der Code lässt sich aber nicht direkt übernehmen.

## Empfehlungen

### Direkt übernehmen (Cherry-Pick, sauber anwendbar)
| Was | Quelle | Aufwand |
|---|---|---|
| KI-Fehler geben keine internen Fehlertexte mehr aus | smilerz `5e19020b` | gering, sauber angewendet |
| `version.py` zeigt Fork-Version (git describe) und Link auf unseren Fork | marcherschel `eab49a93` | gering, sauber angewendet |

### Klein nachbauen (Sicherheits- und Fehlerbehebungen, Konflikte nur wegen Abweichung)
| Was | Quelle | Warum |
|---|---|---|
| `style` aus der Markdown-Allowlist entfernen | smilerz `b3b63fb2` | eine Zeile, Lücke besteht in unserem `develop` (`cookbook/templatetags/custom_tags.py:57`) |
| Private Rezepte in Essensplan, Einkaufsliste, Büchern | smilerz `e24f0d7b`, `70f81f6e` | Datenschutz im Haushalt |
| Keine fremden Space-IDs über Batch-Endpunkte | smilerz `a77bf128` | Sicherheitsfix |
| ReDoS im Zutatenparser | smilerz `7b2dc52f` | klein, gut getestet |
| Portionen unter 1 im API und Editor ablehnen | smilerz `4cc93c9e`, `fa5b2ae1` | klein |
| Einkaufsliste: Sync-Schleife und Listener beim Verlassen stoppen | smilerz `7c80749e`, `5c627e17` | Akku/Mobil |
| CI überspringt Tests bei reinen Doku-Änderungen | smilerz `ab305cb2`, marcherschel `29ca71da` | spart CI-Zeit |

Sinnvoll als ein gemeinsamer PR „Sicherheits- und Stabilitätsfixes aus anderen Forks“, jeweils mit den Tests aus dem Original.

### Als Vorlage für das moderne Design (neu umsetzen, nicht kopieren)
- noahpetrie: Aufbau des Themes in einer CSS-Datei, einklappbare Seitenleiste, Cmd+K-Menü, ruhigere Kopfzeilen und Tabellen. Die zwei Theme-Commits (`a02dc81a`, `a56e4c46`) kollidieren nur leicht und eignen sich als Referenz.
- smilerz: Essensplan als Tagesliste auf Handys (`35d9897b`), Einstellungen als zwei Bildschirme auf Handys (`6d677e02`), Kochzeit auf der Rezeptkarte.
- DSchreyer: Such-Chip-Leiste, Endlos-Scrollen, Startseiten-Schnellfragen („bis 20 Min“). Passt sehr gut zu deinen Vorlieben (schnell, einfach).

### Funktionen für später (jeweils erst nach deiner Freigabe)
- DSchreyer: „Heute geplant“ + Kochprotokoll per Tipp, Viertelsterne, „Passt dazu“, schnellere Suche, Suche über Zutaten.
- Alex-Delaveau: „Rezepte ziehen“ für die Wochenplanung (passt zu „dynamic meal prep“), Lebensmittel-Duplikate aufräumen.
- noahpetrie: „Ready to Cook“, Ausrüstung pro Rezept, Drag and Drop im Essensplan.
- dr-froehlich: Arbeits- und Wartezeit pro Schritt, Rezeptsumme daraus berechnet.

### Fürs Verschlanken
- marcherschel: Single-Tenant-Modus und Schalter zum Abschalten von Einladungen (`ff7e2961`). Für einen Haushalt mit einem Space passt das gut; Code kollidiert, wäre also nachzubauen.
- smilerz hat ungenutzte Einstellungen entfernt („Auto On Hand“, „Filter to Supermarket“, tote Theming-Felder). Gute Kandidaten für deine Entfernungsliste.

### Eher nicht übernehmen
- Vorrats-/Pantry-Systeme (smilerz, noahpetrie): groß, viele Migrationen, widerspricht dem Ziel, die App schlanker zu machen.
- Ganz auf smilerz `preview` wechseln: eigene, gesquashte Migrationskette, kein Weg zurück zu Upstream.

## Vorgeschlagene Reihenfolge

1. Video-Migration auf `0243a_...` umbenennen (vor dem Merge von PR #1).
2. PR mit den beiden direkt übernehmbaren Commits und den kleinen Sicherheitsfixes.
3. Upstream-Sync-Workflow nach Vorbild silasg.
4. Modernes Design als einzelne Theme-Datei, mit den Mobil-Ideen von smilerz und DSchreyer.
5. Danach Verschlanken, dann einzelne Funktionen nach Wunsch.

Nichts davon ist bisher in den Fork übernommen.
