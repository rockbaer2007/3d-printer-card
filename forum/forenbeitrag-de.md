# 3D Printer Card – kompakte Klipper-/Moonraker-Anzeige für Home Assistant

Hallo zusammen,

ich habe eine kompakte **3D Printer Card** für Home Assistant erstellt. Sie bringt die wichtigsten Druckerinformationen auf eine Card – mit Livekamera, Temperaturgraphen und mehreren Druckerprofilen.

**Voraussetzung:** Der Drucker verwendet **Klipper und Moonraker**, und die [Moonraker-Integration](https://github.com/marcolivierarsenault/moonraker-home-assistant) ist in Home Assistant eingerichtet.

Die Card zeigt:

- Druckstatus, Dateiname, Fortschritt und aktuelle Schicht
- Druckdauer, Restzeit, geschätzte Gesamtdauer und Fertigstellungszeit
- Düsen- und Betttemperatur mit Ist-/Sollwerten in einem gemeinsamen Graphen
- Board- und Padtemperatur in einem weiteren Graphen
- Livekamera rechts, optional mit kleiner Modellvorschau
- Druckgeschwindigkeit, Lüfter und Druckermeldungen

Bis zu **20 Druckerprofile** lassen sich im visuellen Editor mit eigenen Entitäten und Kameras hinterlegen. Die Auswahl erfolgt über die HA-typische Entitätensuche.

Die Card dient hauptsächlich als Anzeige. **Ein Druckabbruch ist nach Bestätigung möglich**; weitere Druckerbedienung bleibt beispielsweise in Mainsail. Die kompakte Darstellung passt sich auch schmalen Bildschirmen an. Standardbreite: 24 Spalten, Höhe automatisch, Kamera am Desktop ungefähr ein Drittel der Card.

Aktuell ist Version **0.1.7** verfügbar. Die Anzeige wurde mit echten Entitäten unter Home Assistant 2026.11.3 geprüft. Ein laufender Druck wurde im Test nicht abgebrochen. Der Editor ist derzeit Deutsch, die Dokumentation gibt es auf Deutsch, Englisch und Französisch.

**Installation:** Als benutzerdefiniertes **Dashboard-Repository** im Marketplace hinzufügen. Eine Aufnahme in den allgemeinen Marketplace-Katalog ist noch nicht erfolgt. Vorhandene Druckerprofile bleiben kompatibel.

- [Im Marketplace öffnen](https://my.home-assistant.io/redirect/hacs_repository/?owner=rockbaer2007&repository=3d-printer-card&category=plugin)
- [GitHub](https://github.com/rockbaer2007/3d-printer-card)
- [Release mit ZIP](https://github.com/rockbaer2007/3d-printer-card/releases/tag/v0.1.7)
- [Deutsche Dokumentation](https://opensource.ugso-software.de/projects/3d-printer-card/)

Rückmeldungen und Erfahrungen mit weiteren Klipper-Druckern sind willkommen!
