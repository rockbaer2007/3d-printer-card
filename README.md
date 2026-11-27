# 3D Printer Card

Version 0.1.7 · Home-Assistant-Dashboard-Card für Klipper und Moonraker.

[English](README.en.md)

## Installation über Marketplace

[GitHub](https://github.com/rockbaer2007/3d-printer-card) · [Release und ZIP](https://github.com/rockbaer2007/3d-printer-card/releases/tag/v0.1.7) · [Dokumentation](https://opensource.ugso-software.de/projects/3d-printer-card/)

[![3D Printer Card im Marketplace öffnen](assets/marketplace.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=rockbaer2007&repository=3d-printer-card&category=plugin)

Repository über den Button oder im Marketplace unter **Benutzerdefinierte Repositories** als **Dashboard** hinzufügen und herunterladen: `https://github.com/rockbaer2007/3d-printer-card`. Ressource: `/hacsfiles/3d-printer-card/3d-printer-card.js`, Typ JavaScript-Modul. Anschließend in der HA-Card-Auswahl **3D Printer Card** auswählen. Eine Aufnahme in den allgemeinen Marketplace-Katalog ist ein separater Schritt und noch nicht erfolgt.

Bei Umstieg von der lokalen Testinstallation nur die bisherige eigene Ressource `/local/ugso-moonraker/moonraker-display-card.js?...` durch die Marketplace-Ressource ersetzen; dieselbe Card nicht über zwei Ressourcen laden. Vorhandene `custom:moonraker-display-card`-Konfigurationen und Profile bleiben kompatibel.

## Voraussetzungen

**Funktioniert nur mit Klipper und Moonraker. Die Moonraker-Integration muss in Home Assistant installiert und für den jeweiligen Drucker eingerichtet sein.**

- [Moonraker-Integration auf GitHub](https://github.com/marcolivierarsenault/moonraker-home-assistant)
- [Moonraker-Integration im Marketplace öffnen](https://my.home-assistant.io/redirect/hacs_repository/?owner=marcolivierarsenault&repository=moonraker-home-assistant&category=integration)

Die Integration stellt die Entitäten bereit; die 3D Printer Card zeigt deren Werte an.

Eigenständige Card für Home Assistant und die vorhandene Moonraker-Integration. Keine eigene Druckerverbindung, keine Zugangsdaten, keine externen Laufzeitbibliotheken. Getestet mit Home Assistant 2026.11.3. Die Editorbeschriftungen sind derzeit Deutsch.

Anzeige: Status, Dateiname, Fortschritt, Druckdauer, Restzeit, geschätzte Gesamtdauer und Fertigstellung, Schichten, Ist-/Solltemperaturen von Düse und Bett, Board-/Padtemperatur, Geschwindigkeit/Lüfter, Druckermeldungen, Vorschau und Livekamera. Kein Filamentverbrauch und keine Gesamtstatistik.

Zwei native HA-History-Graphen: vier Kurven Düse/Bett Ist/Soll sowie zwei Kurven Board/Pad Ist. Die historischen Daten stammen aus dem HA-Recorder; ausgeschlossene Entitäten haben keinen Verlauf. Vorhandene Ist-/Soll-Einheiten bleiben unverändert. Die Card normalisiert die Zeitanzeige anhand der Einheiten der Entitäten, ohne 24-Stunden-Überlauf.

Standardbreite: 24 Spalten im normalen HA-Abschnittsraster, Höhe automatisch. Der Beispielabschnitt überspannt zwei der maximal vier Abschnittsspalten. Im Panel-Modus ignoriert HA die eingestellte Card-Breite; deshalb nutzt das Beispiel jetzt `type: sections`. Größere Breiten bleiben über die HA-Layoutkonfiguration möglich, sofern der Abschnitt ausreichend breit eingestellt ist. Kompakte Wertefelder (16/18 px), reduzierte Abstände und Temperaturdiagramme mit maximal 140 px Zeichenfläche zuzüglich Überschrift/Legende. Kamera am Desktop ein Drittel der Inhaltsspalten, bei schmalen Cards untereinander. Die Modellvorschau liegt als kleines Vorschaubild unten rechts über der Kamera und beansprucht keine zusätzliche Zeile. Kein Kamera-Tipp öffnet weitere Bedienung.

Einzige Aktion: Druck abbrechen, nur bei printing/paused und betriebsbereitem Drucker, mit Bestätigung und erneuter Zustandsprüfung. Das Drücken des Abbruch-Buttons wird erst nach Bestätigung über den vorhandenen HA-Button ausgeführt. Unbekannter letzter Betätigungszeitpunkt des HA-Buttons ist normal.

Manuelle Installation: Zuerst HA-Einstellungen sichern. `3d-printer-card.js` unter `/config/www/3d-printer-card/` ablegen und `/local/3d-printer-card/3d-printer-card.js?v=0.1.7` als JavaScript-Modul registrieren. `dashboard.yaml` ist eine Vorlage; alle Beispielentitäten durch die eigenen ersetzen. Kein HA-Neustart nötig; nach Ressourcenänderungen den Browser neu laden. Bestehende Profile bleiben kompatibel. Die technische Card-ID `custom:moonraker-display-card` bleibt erhalten.

## Forenbeiträge

Kopierfertig: [Deutsch](forum/forenbeitrag-de.md) · [English](forum/forum-post-en.md).

## Druckerprofile im visuellen Editor

1. Dashboard bearbeiten, bei der Card auf **Bearbeiten** klicken.
2. **Profil hinzufügen** oder vorhandenes Profil auswählen und **Profil bearbeiten** öffnen.
3. Profilname eingeben und unter **Drucker erkennen** die Entität `sensor.<präfix>_current_print_state` über die native HA-Entitätensuche auswählen. Das gemeinsame Präfix und die Standardzuordnungen werden automatisch erkannt; bei anderen Namen das Präfix manuell eintragen.
4. Livekamera und Modellvorschaubild auswählen. Die übrigen Zuordnungen stehen in aufklappbaren Gruppen für Druckstatus, Temperaturen, Druckzeiten und weitere Anzeigen. Solltemperaturen erlauben `number` oder `sensor`; Kameras sind auf `camera`, Druckabbruch auf `button` begrenzt. Die Auswahl zeigt die üblichen HA-Namen, Bereiche, Geräte und Entitäts-IDs mit Suchfeld.
5. **Profil übernehmen**, anschließend im äußeren Card-Editor **Speichern**. **Abbrechen** im Profildialog verwirft nur dessen Entwurf; **Abbrechen** im äußeren Editor verwirft alle noch nicht gespeicherten Card-Änderungen.

Maximal 20 Profile. Namensabweichungen lassen sich vollständig ohne YAML zuordnen. Nicht bearbeitete Profile, individuelle Zuordnungen und zusätzliche Konfigurationswerte bleiben erhalten. Änderungen an einer zwischenzeitlich neu geladenen Konfiguration werden nicht durch einen alten Dialogentwurf überschrieben. Weder Auswahl noch Profilwechsel senden Druckerbefehle. Weitere Integrationsvarianten und zusätzliche UI-Sprachen sind noch nicht geprüft.

Alternativ lassen sich Profile weiterhin über eine `profiles`-Liste mit je `title`, `entity_prefix` und optionalen `entities` hinterlegen. Ab zwei Profilen erscheint eine Auswahl oben in der Card. Alle Anzeigen, Graphen, Kameras und die gesicherte Abbruchaktion beziehen sich ausschließlich auf das gewählte Profil. Nicht vorhandene weitere Drucker werden nicht erfunden oder angelegt.
