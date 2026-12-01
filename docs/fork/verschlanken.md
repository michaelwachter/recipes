# Vorschlag: Tandoor schlanker und meinungsstärker machen

Stand: 1. Dezember 2026 · **Nur ein Vorschlag. Es wird nichts entfernt oder versteckt, bevor MeHe die Liste
bestätigt hat.** Bitte pro Punkt mit ✅ (so machen), ❌ (behalten) oder ✏️ (anders) antworten.

## Grundidee

1. **Nichts löschen, sondern ausblenden.** Datenbankfelder, API und Daten bleiben erhalten. Dadurch:
   kein Datenverlust, kitshn funktioniert weiter, ein späterer Abgleich mit Upstream bleibt einfach,
   und alles ist mit einem Commit rückgängig zu machen.
2. **Ein Schalter „Erweiterte Funktionen“** (pro Benutzer, Standard: aus). Was selten gebraucht wird,
   erscheint nur, wenn er an ist. So wird die App für den Alltag schlank, ohne etwas wegzunehmen.
3. **Feste, gute Standards statt Einstellungen.** Wo eine Option kaum jemand ändert, legen wir den Wert fest
   und blenden die Option aus.

Die Vorschläge sind auf eure Nutzung zugeschnitten: ein Haushalt, ~2 Portionen, Essensplan + Einkaufsliste,
Rezepte per URL importiert und gut verschlagwortet, kitshn als App, mobile Browser zuerst.

## A. Navigation (Hauptmenü)

Heute: Start, Suche, Essensplan, Einkaufen, Import, Vorrat, Bücher, Datenbank, Einstellungen, Hilfe, Admin.

| # | Vorschlag | Begründung |
|---|---|---|
| A1 | Hauptmenü auf **Rezepte, Essensplan, Einkaufen, Importieren** reduzieren | Das sind die Alltagsfunktionen |
| A2 | **Vorrat (Pantry/Inventar)** nur mit „Erweitert“ | Eigene Lagerverwaltung, sonst ungenutzt |
| A3 | **Bücher** nur mit „Erweitert“ | Keywords/Filter decken das meist ab |
| A4 | **Datenbank** (≈40 Modell-Listen) nur mit „Erweitert“ | Werkzeug für Admins, nicht für den Alltag |
| A5 | **Admin** und **Hilfe** ins Benutzermenü statt Hauptnavigation | Selten gebraucht |

## B. Einstellungen, die einen festen Standard bekommen

| # | Einstellung (Ort) | Vorschlag: fester Wert |
|---|---|---|
| B1 | Navigationsfarbe, Textfarbe, Logo anzeigen, „sticky“ Navigation (Aussehen) | Kommt aus dem (Modern-)Theme |
| B2 | Theme-Auswahl (Aussehen) | Hell/Dunkel automatisch nach System + Modern-Schalter |
| B3 | Linkshänder-Modus (Aussehen) | aus |
| B4 | Dezimalstellen (Aussehen) | 2 |
| B5 | Brüche verwenden (Aussehen) | aus (oder an – eure Wahl) |
| B6 | kJ statt kcal | kcal |
| B7 | Standardseite (Aussehen) | Startseite/Suche |
| B8 | Kommentare anzeigen (Aussehen) | aus (Kochprotokoll bleibt) |
| B9 | Such-Methoden pro Feld, Trigram-Schwelle (Suche) | ein guter Standard (unaccent + Teilwort + Volltext), Seite ausblenden |
| B10 | CSV-Trennzeichen und -Präfix (Einkaufen) | ausblenden (Export bleibt mit Standardwerten) |
| B11 | Auto-Sync-Intervall Einkaufsliste (Einkaufen) | fester Wert, z. B. 5 s |
| B12 | „Letzte Tage“ der Einkaufsliste, Standard-Verzögerung (Einkaufen) | fester Wert |
| B13 | Lebensmittel-Listen automatisch aktualisieren (Einkaufen) | an |
| B14 | Geräte: Debug-Ansicht der Einkaufsliste | ausblenden |
| B15 | Geräte: Wochennummern im Kalender | aus, ausblenden |

Bleiben sichtbar (wirklich nützlich): Essensplan → Einkaufsliste automatisch, Vorräte ausschließen,
verknüpfte Rezepte einbeziehen, Supermarkt-Filter, Standard-Mahlzeit, Startseite zeigt Essensplan,
Sprache, Passwort/E-Mail.

## C. Funktionen hinter „Erweitert“ (oder ganz ausblenden)

| # | Funktion | Vorschlag |
|---|---|---|
| C1 | Mehrere Spaces, Space-Limits, Space-Wechsel | ausblenden (ein Space) |
| C2 | Haushalte, Einladungslinks, Gruppen/Benutzer-Verwaltung | „Erweitert“ (braucht man einmal beim Einrichten) |
| C3 | Externe Speicher und Sync (Dropbox, Nextcloud, lokal) | ausblenden |
| C4 | Telegram-Bot | ausblenden |
| C5 | Home-Assistant-Connector | „Erweitert“ (falls ihr Home Assistant nutzt: behalten) |
| C6 | Automationen (Ersetzungsregeln beim Import) | „Erweitert“ |
| C7 | Custom Filter, Property-/Nährwert-Editor, Einheiten-Umrechnungen, Zutaten-Editor | „Erweitert“ |
| C8 | Open-Data-Import, USDA-Nährwertsuche (FDC) | „Erweitert“ |
| C9 | KI-Provider-Verwaltung, KI-Protokoll | „Erweitert“ (KI-Import selbst bleibt, falls genutzt) |
| C10 | API-Token-Verwaltung, API-Browser | „Erweitert“ (kitshn-Login funktioniert weiter) |
| C11 | Import-Formate: 26 → nur **URL, Mealie, Tandoor, Paprika, Chefkoch-Seiten** im Menü | Rest unter „Erweitert“ |
| C12 | Abrechnung/Hosted-Hinweise („Upgrade now“) | ausblenden (nur für gehostete Instanz relevant) |

## D. Was dafür technisch nötig ist

* Ein Benutzer-Feld oder Geräte-Einstellung `show_advanced` (Gerät: kein DB-Feld nötig, nur localStorage).
* Navigation (`composables/useNavigation.ts`), Einstellungsseiten (`components/settings/*`) und
  Datenbank-Seite lesen den Schalter.
* Feste Standards: Defaults im Frontend-Store setzen; Backend-Felder bleiben.
* Geschätzter Umfang: 1–2 Tage, ein PR, gut mit Tests abzudecken (Vitest für Store und Navigation).

## E. Bewusst nicht im Vorschlag

* Nichts an Rezepten, Schritten, Zutaten, Keywords, Essensplan, Einkaufsliste, Kochprotokoll.
* Keine Änderungen an der API (kitshn).
* Kein Entfernen von Code oder Daten. Das wäre ein zweiter, späterer Schritt – nur wenn ihr nach einer Weile
  merkt, dass ihr etwas wirklich nie braucht.
