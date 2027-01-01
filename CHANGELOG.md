# Changelog

All notable changes to **AEMET Alertas** are documented here.

The project follows a simple release-oriented changelog. Version numbers refer to the integration version exposed by Home Assistant.

## [1.0.7] - 2027-01-01

- Added the V3 severity-led Lovelace design: animated scenes, light/dark themes, clear validity, critical parameters, expandable details and mobile adaptation.
- Added all-level selection and severity-first ordering; new/update badges preserve the official warning level.
- Distinguish upcoming, ongoing, ended and uncertain CAP validity. Existing entity IDs and advance-warning automation semantics remain unchanged.
- Track successful consultation timestamps and reject partial/unparseable snapshots rather than interpreting them as clear weather.
- Honor CAP Update/Cancel references and correctly identify coastal phenomena.
- Automatically migrate bundled UI resource URLs and remove only redundant bundled module entries. YAML/external resources remain untouched.
- Added functional Python, JavaScript and real Chromium regression checks.

## [1.0.3] - 2026-11-03

### Fixed

- Fixed `new_alert` for the first alert after a clear state.
- Moved TAR/GZIP decompression and CAP parsing to the executor.
- Bundled the AEMET Alertas Lovelace card with automatic registration.

## [1.0.0] - 2026-10-30

### Added

- Direct retrieval of AEMET weather alerts through official public data channels.
- Dynamic discovery of provinces and official alert zones.
- Home Assistant Config Flow for setup and configuration.
- Configurable filters for alert levels and meteorological phenomena.
- Support for green, yellow, orange and red alert levels.
- Sensors with active alert counts by level.
- Binary sensors for each alert level.
- Active phenomena grouped by alert level.
- Event entity supporting `new_alert`, `updated_alert` and `ended_alert`.
- Home Assistant Device Registry and Entity Registry integration.
- HACS validation workflow.
- Home Assistant Hassfest validation workflow.
- Custom project branding and documentation.

### Documentation

- Initial public README.
- Home Assistant screenshots covering installation, configuration and entities.
- Automation examples for red and orange alerts.
- Legal and AEMET data-source information.

[1.0.0]: https://github.com/jacumal/aemet-alertas/releases/tag/v1.0.0
