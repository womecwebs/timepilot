# TimePilot Browser Extension (Manifest V3 Starter)

Self-contained browser extension for Chrome, Edge, Brave, and Firefox MV3 builds.

## Features
- **3–6 pinned live clocks** stored via `chrome.storage.sync` (with `localStorage` fallback).
- **24-hour overlap scrubber** with core work-hour indicators (`09:00–17:00`).
- **One-click Discord timestamp copy** (`<t:UNIX:R>`) for the current or scrubbed instant.
- **Right-click conversion context menu**: highlight any time text on a page and select *Convert in TimePilot*.

## Load Unpacked (Chrome / Edge / Brave)
1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this `/extension` directory.
4. Pin **TimePilot World Clock & Converter** to your toolbar.

## Store Submission Checklist
- [ ] Add `16x16`, `48x48`, and `128x128` monochrome PNG icons in `/extension/icons/` and wire `"icons"` in `manifest.json`.
- [ ] Update `targetUrl` in `background.js` and `Open Cockpit` href in `popup.html` after cutting over to your custom root domain.
- [ ] Record 1280×800 dark-mode popup screenshots and publish to Chrome Web Store & Firefox Add-ons.
