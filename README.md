# ScamShield

**Protecting people from digital deception.**

ScamShield is an early-stage open-source browser extension project designed to help people recognize phishing, scams and suspicious websites through clear, actionable explanations.

## Project status

Working prototype. It inspects addresses only, knows a short list of brands and must not be your only protection.

<img src="docs/images/popup.png" alt="ScamShield popup warning that an address starting with paypal.com actually belongs to secure-login.xyz" width="360" />

## What it checks

Everything runs locally. ScamShield never opens the link and sends nothing anywhere.

| Check | Example | Result |
| --- | --- | --- |
| Brand domain used as a subdomain | `paypal.com.secure-login.xyz` | Warning |
| Brand domain running into the real one | `olx.pl-oferta1234.shop` | Warning |
| Lookalike characters | `paypa1.com`, `rnicrosoft.com`, Cyrillic letters | Warning |
| Brand name next to words like “login” | `secure-paypal-login.top` | Warning |
| Login information hiding the host | `https://paypal.com@other.example` | Warning |
| Redirect to a suspicious address | `google.com/url?q=https://paypa1.com` | Warning |
| Misspelled or unlisted brand domain | `gooogle.com`, `paypal.top` | Notice |
| Redirect to another site, short links | `bit.ly/3abcd` | Notice |
| HTTP, IP addresses | `http://203.0.113.7` | Notice |

Warnings and notices change the verdict. Info items only add context. The popup always shows the registrable domain in bold, because that is the part that tells you who runs the site.

Brands come from lists for [global services](src/brands/global.ts), [Romania](src/brands/ro.ts), [Moldova](src/brands/md.ts), [Ukraine](src/brands/ua.ts) and [Poland](src/brands/pl.ts). All lists are always active. The interface follows the browser language: English, Romanian, Ukrainian, Polish or Russian.

Known limits: brands outside these lists, brand names that appear only in the path, and deceptive sites with ordinary names are not detected. Some are tracked as `KNOWN_MISSES` in [the fixtures](src/fixtures.ts).

## Telegram bot

The same rules also run as a Telegram bot: forward a message or paste a link and get an explanation in your language. It works on phones, where browser extensions mostly do not. See [bot/README.md](bot/README.md).

## Try it

1. With Node.js 22, run `npm ci` and `npm run build`.
2. Open `chrome://extensions` and enable developer mode.
3. Choose “Load unpacked” and select the `dist` directory.

## MVP goals

- Analyze the current page URL locally on demand.
- Explain suspicious URL characteristics in plain language.
- Distinguish suspicious signals from confirmed malicious activity.
- Avoid transmitting browsing history or personal data by default.

## Stack

TypeScript, Manifest V3, local detection rules and automated tests. The only runtime dependency is [tldts](https://github.com/remusao/tldts), which bundles the Public Suffix List. Chromium first; Firefox compatibility later.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), [ROADMAP.md](ROADMAP.md) and [SECURITY.md](SECURITY.md).

ScamShield is not a guarantee of website safety. The project name is provisional pending trademark review.
