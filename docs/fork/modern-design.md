# Modern-Design (optional)

Ein optionales, kompakteres Design für Tandoor, Fokus **mobiler Browser** (iOS Safari, Android Chrome).
Standard bleibt das klassische Design. Einschalten pro Gerät: **Einstellungen → Kosmetisch → Modernes Design (Beta)**.
Gespeichert wird im Browser (`localStorage`, Device-Settings), es gibt **keine Datenbank- oder API-Änderung**.

![Startseite mobil: klassisch links, modern rechts](img/modern-design/mobile-start.jpg)

## Aufbau

| Datei | Zweck |
| --- | --- |
| `vue3/src/assets/modern_design.css` | Die Theme-Datei. Alle Regeln hängen an `html.tandoor-modern`, ohne die Klasse wirkt nichts. |
| `vue3/src/utils/modern_design.ts` | Schaltet das Design an/aus: setzt die Klasse, tauscht Farben der Vuetify-Themes `light`/`dark` (Namen bleiben gleich, damit bestehende `.v-theme--dark`-Regeln greifen), legt einige Komponenten-Defaults darüber (Eingabefelder `outlined`, `comfortable`, abgerundet) und stellt beim Ausschalten alles wieder her. Dazu Seitenübergänge (View Transitions API) und Browser-Integration (`theme-color`, `viewport-fit`). |
| `vue3/src/stores/UserPreferenceStore.ts` | Neue Device-Einstellung `general_modernDesign` (Standard `false`), `updateTheme()` ruft das Modul auf. |
| `vue3/src/components/settings/CosmeticSettings.vue` | Schalter (wirkt sofort, ohne Speichern-Knopf). |
| `vue3/src/apps/tandoor/Tandoor.vue` | Nur bei aktivem Design: Top-Bar `compact` (48 px), Klassen als CSS-Anker. Untere Navigation: `aria-label` für Screenreader (in beiden Designs). |
| kleine Anker | `recipe-card-image`/`recipe-card-title` (RecipeCard), `recipe-view-page` (RecipeViewPage), 2 Rezepte pro Reihe auf dem Handy (`homePageCols(…, compact)`). |

Weitere Design-Arbeit gehört in `modern_design.css`. Neue Funktionen müssen in beiden Designs funktionieren;
wer eine Komponente gezielt im Modern-Design anpassen will, gibt ihr eine Klasse und stylt sie unter `.tandoor-modern`.

## Was sich ändert

- **Kompakter:** Basis-Schrift 15 statt 16 px (alles in `rem` wird ~6 % kleiner), Top-Bar 48 statt 64 px,
  Systemschrift (San Francisco auf iOS, Roboto auf Android), straffere Überschriften, Buttons ohne GROSSBUCHSTABEN.
- **Flächen:** warmes Hellgrau als Grund, Karten mit feiner Linie, 16 px Rundung und weichem Schatten,
  Menüs und Dialoge abgerundet, Scrim mit leichter Unschärfe. Dunkelmodus mit eigener, wärmerer Palette.
- **Glas-Leisten:** Top-Bar halbtransparent mit Unschärfe (die Navigationsfarbe aus den Einstellungen gilt nur im klassischen Design).
  Untere Navigation: schmale, zentrierte Pill-Leiste (max. 300 px) nur mit Icons, deckend statt Glas, aktiver Bereich als farbige Pill.
- **Bewegung:** Seitenwechsel mit kurzem Überblenden (View Transitions API), neue Seiten gleiten 8 px herein,
  Rezeptbilder zoomen bei Hover leicht, Tippen gibt ein kurzes Feedback. Alles aus bei „Bewegung reduzieren“.
- **Mobil:** zwei Rezeptkarten pro Reihe auf der Startseite, Rezeptansicht mit 8 px Rand statt randlos, schmalere Container-Ränder.

## Recherche: mobile Browser (Stand Dezember 2026)

Umgesetzt:

| Thema | Problem | Lösung im Theme |
| --- | --- | --- |
| Zoom beim Tippen ins Eingabefeld (iOS) | Safari zoomt bei Schrift < 16 px in Inputs; durch die 15-px-Basis wäre das passiert. | `@media (pointer: coarse)`: Inputs immer 16 px. |
| Safe Areas | `env(safe-area-inset-*)` ist ohne `viewport-fit=cover` immer 0. | Das Modul ergänzt `viewport-fit=cover` nur im Modern-Design; untere Navigation, `v-main` und Top-Bar berücksichtigen die Insets (Home-Indikator, Notch im Querformat). |
| Toolbar-Farbe iOS 26 | Safari 26 ignoriert `theme-color` und färbt seine Leisten nach dem `body`-Hintergrund bzw. fixen Elementen. | `html`/`body` bekommen die Theme-Hintergrundfarbe. |
| Adressleiste Android Chrome | Chrome nutzt `theme-color`; Tandoor setzt dort die Nav-Farbe. | Im Modern-Design wird `theme-color` auf den App-Hintergrund gesetzt, beim Ausschalten zurück. |
| Tippverzögerung / Doppeltipp-Zoom | Doppeltipp auf Buttons zoomt. | `touch-action: manipulation` auf Buttons, Links, Listeneinträgen. |
| Tap-Highlight | Grauer Kasten beim Tippen (WebKit). | `-webkit-tap-highlight-color: transparent`, eigenes Feedback per `:active`. |
| Schriftvergrößerung im Querformat | iOS skaliert Text automatisch. | `text-size-adjust: 100%`. |
| Scrollen in Dialogen | Scrollt am Ende die Seite dahinter mit. | `overscroll-behavior: contain` in Dialogen und Bottom-Sheets. |
| Touch-Ziele | Unter 44 px schwer zu treffen. | Listeneinträge und Navigation mindestens 44 px. |
| Hover auf Touch | Hover-Effekte „kleben“ nach dem Tippen. | Hover-Effekte nur unter `@media (hover: hover)`. |
| Bewegung | Manche Nutzer vertragen keine Animationen. | `prefers-reduced-motion` schaltet alle Animationen ab. |

Bewusst nicht gemacht:

- `overscroll-behavior` auf der ganzen Seite: würde Pull-to-Refresh in Chrome abschalten (Funktionsänderung).
- `maximum-scale=1` / `user-scalable=no`: verhindert Zoomen und ist schlecht für Barrierefreiheit.
- Feature 3 (Einstellungen in zwei Schritten) und andere Mobil-Features: eigener Strang, siehe HANDOVER.md.

Quellen: [Ben Frain: iOS 26 Safari theme-color tab tinting](https://benfrain.com/ios26-safari-theme-color-tab-tinting-with-fixed-position-elements/),
[Mobile CSS consistency: best practices 2026](https://dev.to/ohugonnot/mobile-css-consistency-all-best-practices-in-2026-4l5l),
[Chrome: What's new in view transitions](https://developer.chrome.com/blog/view-transitions-in-2025),
[caniuse: View Transitions](https://caniuse.com/view-transitions).

## Screenshots

Lokal mit Beispielrezepten (generierte Bilder), 390 × 844 (iPhone-Größe), links klassisch, rechts modern.

![Rezeptansicht](img/modern-design/mobile-recipe.jpg)
![Speiseplan](img/modern-design/mobile-plan.jpg)
![Einstellungen](img/modern-design/mobile-settings.jpg)
![Dunkelmodus](img/modern-design/mobile-dark.jpg)
![Desktop](img/modern-design/desktop-start.jpg)

## Offene Ideen

- Speiseplan-Kalender auf dem Handy (wird durch Feature 2 „Tagesliste“ ersetzt).
- Graue „+“-Leisten auf der Startseite (Speiseplan-Karten) dezenter gestalten.
- Logo im Dunkelmodus: aktuell per CSS-Filter aufgehellt; besser wäre eine eigene helle Logo-Datei.
- Auf echten Geräten prüfen: iPhone (Safari, iOS 26) und Android (Chrome), auch als „Zum Home-Bildschirm“.
