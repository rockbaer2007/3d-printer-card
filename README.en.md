# 3D Printer Card

[Deutsch](README.md) · Version 0.1.7.

**Works only with Klipper and Moonraker. The Moonraker Home Assistant integration must be installed and configured for each printer.**

- [Required Moonraker integration on GitHub](https://github.com/marcolivierarsenault/moonraker-home-assistant)
- [Open the Moonraker integration in Marketplace](https://my.home-assistant.io/redirect/hacs_repository/?owner=marcolivierarsenault&repository=moonraker-home-assistant&category=integration)

## Install with Marketplace

[GitHub](https://github.com/rockbaer2007/3d-printer-card) · [Release and ZIP](https://github.com/rockbaer2007/3d-printer-card/releases/tag/v0.1.7) · [Documentation](https://opensource.ugso-software.de/en/projects/3d-printer-card/). No default Marketplace catalog listing has been requested yet.

[![Open 3D Printer Card in Marketplace](assets/marketplace.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=rockbaer2007&repository=3d-printer-card&category=plugin)

Use the button or add `https://github.com/rockbaer2007/3d-printer-card` as a **Dashboard** repository under Marketplace custom repositories and download it. Module resource: `/hacsfiles/3d-printer-card/3d-printer-card.js`. Select **3D Printer Card** in the Home Assistant card picker. Replace an existing local preview resource instead of loading both versions. Existing `custom:moonraker-display-card` configurations remain compatible.

For manual installation, back up your settings, copy `3d-printer-card.js` to `/config/www/3d-printer-card/` and register `/local/3d-printer-card/3d-printer-card.js?v=0.1.7` as a JavaScript module. Replace all example entities in `dashboard.yaml`. Reload the browser after updating resources; no HA restart is needed. Tested with Home Assistant 2026.11.3.

## Features

- Printer profiles with native HA entity selectors for adding and editing printers.
- Print state, filename, progress, elapsed/remaining time, ETA, layers and messages.
- Nozzle/bed actual and target temperatures in one graph; board/pad actual temperatures in another.
- Camera on the right, approximately one third of the width; optional model thumbnail.
- Compact layout, 24-column default and automatic height. Use a sections view; panel views force full width.
- Read-only display except a confirmed print cancellation button. No filament consumption or lifetime totals.

In the card editor choose **Profil hinzufügen** (add profile), enter a name and select the printer's `current_print_state` sensor. The usual Moonraker entity prefix is recognized automatically. Select cameras and adjust individual mappings in the expandable groups. Choose **Profil übernehmen**, then **Speichern** in the outer card editor. The current editor labels are German.

Historical charts use Home Assistant Recorder data. The card uses the existing integration and requires no additional printer login or connection. It has no runtime dependencies outside HA.

## Development

Node.js 24: `npm ci`, `npm run check`, `npm test`, `npm run build`, `npm run test:browser`. The build copies the compatibility source to the standalone `3d-printer-card.js` Marketplace artifact. Browser tests intercept all network requests and do not connect to printers or Home Assistant.

## Forum posts

Ready to copy: [Deutsch](forum/forenbeitrag-de.md) · [English](forum/forum-post-en.md).

MIT license. This is an independent frontend card, not the Moonraker integration itself.
