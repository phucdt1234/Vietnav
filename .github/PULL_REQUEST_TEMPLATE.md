## Summary

Briefly describe what this pull request changes and why.

## Affected Targets

- [ ] Shared core (`src/common/*`)
- [ ] Xiaomi Smart Band 10 (`src/pages/*`, `src/manifest.json`)
- [ ] Xiaomi Watch S4 Beta (`targets/watchs4/*`)
- [ ] Build scripts / CI / docs

## Related Issues / Companion PR

- Closes #
- Related Companion PR (if BLE Protocol v4 or `__cfg__` schema changed):

## Verification

- [ ] `npm run build:all` succeeds locally
- [ ] `npm run release:all` succeeds locally (when release keys are available)
- [ ] Verified in Xiaomi Vela emulator (`Vela_Band10` and/or `Vela_WatchS4`) with `0 JSERROR`
- [ ] Verified Watch S4 circular bezel safe area (no text/icon clipping outside radius 220 px) if Watch S4 UI changed
- [ ] Verified Vela-safe CSS only (explicit `px` sizing, no `gap`, `grid`, or `calc()`)
- [ ] Updated `README.md` or `THIRD_PARTY_NOTICES.md` if assets, dependencies, or scripts changed

## Screenshots (if UI changed)

Attach emulator or physical wearable screenshots for Band 10 and/or Watch S4 Beta.
