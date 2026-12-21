# PROJECT AEGIS

Privacy-first personal development application; native Android foundation and an experimental installable web edition.

## Web alpha v0.1.0

Daily habits and objectives, Chronos time blocks, weekly training checklist with actual reps/time logging, focus/break/round timers, seven-day completion history, and JSON export/import. No user accounts or server-side personal records. No external scripts or analytics.

### Run locally
Serve this directory using a local HTTP server (e.g. `python -m http.server 8000`), then open localhost. Do not open index.html directly; the service worker and installation require HTTPS or localhost.

### Deployment
Enable GitHub Pages under Settings > Pages, Deploy from a branch, main / (root). Open the deployed HTTPS site in Android Chrome and use Install app / Add to Home screen. Offline availability requires a successful initial visit. No APK is included; native Android work remains separate.

### Privacy and limitations
Web storage is not app-encrypted. The browser can clear it, and other pages on the same GitHub Pages origin may be able to read it. Do not enter confidential notes, passwords or journals here. Export backups regularly, keep the JSON file private and do not commit it. Timers are elapsed-time based but background alarms are not guaranteed. Workout recommendations are manual, not automated clinical assessment.

## Security
Public source code, private personal data, verified updates. Never commit credentials, signing keys, journals, backups or personal records. Release signing is independent of GitHub. Sensitive data features require security and recovery testing before use.

## Planned native architecture
Kotlin, Jetpack Compose, encrypted local storage, offline-first operation and opt-in backups. No trusted APK has been released.
