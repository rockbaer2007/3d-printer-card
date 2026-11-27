# 3D Printer Card – a compact Klipper/Moonraker display for Home Assistant

Hi everyone,

I have created a compact **3D Printer Card** for Home Assistant. It brings the essential printer information together with a live camera, temperature charts and multiple printer profiles.

**Requirements:** Your printer must use **Klipper and Moonraker**, with the [Moonraker integration](https://github.com/marcolivierarsenault/moonraker-home-assistant) configured in Home Assistant.

The card displays:

- Print state, filename, progress and current layer
- Elapsed time, remaining time, estimated total duration and completion time
- Actual and target nozzle/bed temperatures in one chart
- Board and pad temperatures in a separate chart
- Live camera on the right, with an optional model thumbnail
- Print speed, fan speed and printer messages

Configure up to **20 printer profiles**, each with its own entities and cameras. The visual editor uses native Home Assistant entity selectors.

The card is primarily a display. **Print cancellation is available after confirmation**; other printer controls remain in tools such as Mainsail. Its compact layout adapts to narrow screens. The default is 24 columns with automatic height; the desktop camera takes approximately one third of the card width.

Version **0.1.7** is available. The display has been checked with real entities on Home Assistant 2026.11.3. No real running print was cancelled during testing. Editor labels are currently German; documentation is available in German, English and French.

**Installation:** Add it to Marketplace as a custom **Dashboard repository**. It is not yet listed in the default Marketplace catalog. Existing printer profiles remain compatible.

- [Open in Marketplace](https://my.home-assistant.io/redirect/hacs_repository/?owner=rockbaer2007&repository=3d-printer-card&category=plugin)
- [GitHub](https://github.com/rockbaer2007/3d-printer-card)
- [Release and ZIP download](https://github.com/rockbaer2007/3d-printer-card/releases/tag/v0.1.7)
- [English documentation](https://opensource.ugso-software.de/en/projects/3d-printer-card/)

Feedback and experiences with other Klipper printers are welcome!
