# VietNav Quick App

Navigation quickapp for Xiaomi Smart Band 10 (212x520, Vela engine). Shows turn arrows, distance, ETA, a speed gauge scaled to the speed limit, a limit badge and speed-camera alerts.

Companion Android app (required, relays Waze Mod data): https://github.com/phucdt1234/Vietnav-companion-app

Architecture, engine quirks and emulator testing workflow: see [CLAUDE.md](CLAUDE.md).

## Install

Sideload `dist/com.yvii.vietnav.debug.<version>.rpk` (debug-signed) via the Vela devtools/aiot toolkit onto the band, install the companion APK on the phone, then enable the Waze Mod source in the companion app.
