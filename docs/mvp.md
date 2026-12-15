# MVP prototype

Install Node.js 22, run `npm install`, `npm test`, and `npm run build`. Open chrome://extensions, enable developer mode and load the dist directory as an unpacked extension.

Paste a suspicious URL into the popup without visiting it, or inspect the current tab. The extension does not fetch URLs, resolve redirects, inspect email, or use reputation databases. Findings are heuristic signals, not proof of fraud. No data is intentionally stored or transmitted. Dependencies need a reviewed lockfile before release.
