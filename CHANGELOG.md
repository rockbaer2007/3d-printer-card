# Änderungen

## 0.1.7

- README DE/EN, Dokumentation und Forenbeiträge verwenden die Bezeichnung „Marketplace“.
- Editorverweis und Card-Beschreibung ebenfalls angepasst.
- Eigener Marketplace-Button ohne abweichende Beschriftung; Installationsadressen, technische IDs, Profile und Einstellungen bleiben kompatibel.
- Kopierfertige Forenbeiträge auf Deutsch und Englisch im Ordner `forum`.

## 0.1.6

- Sichtbarer Card-Name „3D Printer Card“.
- Beschreibung und Editor nennen Klipper, Moonraker und die installierte Moonraker-Integration als Voraussetzung.
- GitHub- und direkter HACS-/Marketplace-Verweis auf die benötigte Integration im Editor und in der Dokumentation.
- Bestehende technische IDs und Profile bleiben kompatibel.
- HACS-Manifest, eigenständige `3d-printer-card.js`, MIT-Lizenz, DE/EN-Anleitung und Installationsbuttons vorbereitet; keine Veröffentlichung.
- Tests verwenden lokale npm-Abhängigkeiten mit Lockdatei und sind ohne fremde Repositorypfade ausführbar. GitHub-Test-/HACS-Workflows vorbereitet.

## 0.1.5

- 24 Spalten als Standardgröße und in der Vorlage für neue Cards.
- Beispielansicht verwendet Abschnitte statt Panel, damit die Breite tatsächlich greift.
- Bestehendes Beispielprofil und Entitätszuordnungen erhalten; Höhe weiterhin automatisch, Kamera rechts ein Drittel.

## 0.1.4

- Automatische Präfixerkennung an die tatsächliche Ereignisreihenfolge nativer HA-Formulare angepasst und auf .197 bestätigt.
- Regressionstest für vor dem Änderungsereignis aktualisierte Formulardaten.

## 0.1.3

- Dialoge zum Hinzufügen und Bearbeiten bestehender Druckerprofile.
- Native HA-Entitätenauswahl für Druckstatus, Kameras und alle Sensor-/Buttonzuordnungen.
- Aufklappbare Zuordnungsgruppen, automatische Standardzuordnungen, explizite Übernahme/Abbrechen und Schutz vor veralteten Dialogentwürfen.
- Bestehende Profilwerte und Einstellungen bleiben erhalten.

## 0.1.2

- Kompakte Wertefelder und Abstände; kleinere Überschriften und Zahlen.
- Flachere Temperaturgraphen mit vollständigen Legenden.
- Kameraspalte weiterhin ein Drittel; Modellvorschau als kleines Overlay.
- Bestehende Profile und Dashboard-Konfiguration unverändert.

## 0.1.1

- Erste auf .197 geprüfte lokale Fassung mit Druckerprofilen, Temperaturen, Graphen, Kamera und abgesichertem Druckabbruch.
