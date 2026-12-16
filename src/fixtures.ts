import type { Assessment } from "./analyzer";

type Fixture = [url: string, expected: Assessment["status"]];

/** Synthetic addresses in the style of real phishing. None are known live campaigns. */
export const DECEPTIVE: Fixture[] = [
  // Real domain pushed to the left
  ["https://paypal.com.secure-login.xyz/verify", "suspicious"],
  ["https://www.paypal.com.example.net/signin", "suspicious"],
  ["https://accounts.google.com.example.org/", "suspicious"],
  ["https://login.microsoftonline.com.example.net/common", "suspicious"],
  ["https://appleid.apple.com.example.info/", "suspicious"],
  ["https://booking.com.example.top/confirm", "suspicious"],
  // Lookalike characters
  ["https://paypa1.com/login", "suspicious"],
  ["https://paypai.com/", "suspicious"],
  ["https://g00gle.com/", "suspicious"],
  ["https://rnicrosoft.com/", "suspicious"],
  ["https://arnazon.com/", "suspicious"],
  ["https://dlscord.com/nitro", "suspicious"],
  ["https://steamcommunlty.com/trade", "suspicious"],
  ["https://faceb00k-page.example/", "suspicious"],
  ["https://app1e.com/", "suspicious"],
  ["https://1inkedin.com/", "suspicious"],
  ["https://paypa1.example.com/", "suspicious"],
  ["https://pаypal.com/", "suspicious"], // Cyrillic а
  ["https://аррӏе.com/", "suspicious"], // entirely Cyrillic
  ["https://gοοgle.com/", "suspicious"], // Greek omicron
  ["https://gïthub.com/", "suspicious"],
  ["https://pay-pal.com/", "suspicious"],
  // Brand next to a call to action
  ["https://secure-paypal-login.top/account", "suspicious"],
  ["https://paypal-support.github.io/", "suspicious"],
  ["https://paypallogin.example/", "suspicious"],
  ["https://paypal-com.example/", "suspicious"],
  ["https://apple-verify.example/", "suspicious"],
  ["https://applesupport.example/", "suspicious"],
  ["https://amazon-refund.example/", "suspicious"],
  ["https://amazon-login.s3.amazonaws.com/index.html", "suspicious"],
  ["https://metamask-wallet.example/", "suspicious"],
  ["https://dhl-payment.example/", "suspicious"],
  ["https://netflix-billing.web.app/", "suspicious"],
  ["https://paypal.secure-login.example/", "suspicious"],
  ["https://paypal-login.onmicrosoft.com/", "suspicious"],
  // Misspellings and bare brand names elsewhere
  ["https://gooogle.com/", "caution"],
  ["https://microsfot.com/", "caution"],
  ["https://instagrm.com/", "caution"],
  ["https://paypal.top/", "caution"],
  ["https://coinbase.pages.dev/", "caution"],
  // Hidden or forwarded destinations
  ["https://paypal.com@other.example/", "suspicious"],
  ["https://www.google.com/url?q=https://paypa1.com/login", "suspicious"],
  ["https://www.google.com/url?q=https://other.example", "caution"],
  ["https://example.com/?next=https://other.example", "caution"],
  ["https://example.com/?next=//other.example/x", "caution"],
  ["https://github.com/login?return_to=https://other.example", "caution"],
  ["https://bit.ly/3abcd", "caution"],
  ["https://example.com/ls/click?upn=abc", "caution"],
  // Other
  ["https://account-verify.example/", "caution"],
  ["http://2130706433/", "caution"],
  ["http://[2001:db8::1]/", "caution"],
];

/** Ordinary addresses that must not alarm anyone. */
export const BENIGN: Fixture[] = [
  "https://example.com/",
  "https://en.wikipedia.org/wiki/Main_Page",
  "https://www.paypal.com/signin",
  "https://www.paypal.com./signin",
  "https://login.microsoftonline.com/common/oauth2/authorize?client_id=x",
  "https://accounts.google.com/o/oauth2/v2/auth?client_id=x&redirect_uri=https://app.example/cb",
  "https://accounts.google.com/signin?continue=https://mail.google.com/",
  "https://www.google.ro/search?q=paypal+login",
  "https://www.google.co.uk/",
  "https://www.amazon.de/gp/cart",
  "https://www.amazon.com.au/",
  "https://fonts.googleapis.com/css2?family=Inter",
  "https://support.apple.com/account",
  "https://appleid.apple.com/",
  "https://github.com/login",
  "https://gist.github.com/",
  "https://raw.githubusercontent.com/a/b/main/c",
  "https://apple.stackexchange.com/questions",
  "https://github.example.com/",
  "https://apple-pie-recipes.example/",
  "https://pineapple-support.example/",
  "https://appie.nl/",
  "https://www.revolt.tv/",
  "https://www.revolution.com/",
  "https://contoso.onmicrosoft.com/",
  "https://paypay.ne.jp/",
  "https://finance.yahoo.com/",
  "https://magicloud.example/",
  "https://shop.example/?target=women",
  "https://shop.example/?url=/account",
  "https://example.com/out/",
  "https://bücher.example/",
  "https://пример.рф/",
  "https://login.example.com/",
  "https://secure.example.com/login",
  "https://my-blog.github.io/",
  "https://bucket.s3.amazonaws.com/file.pdf",
  "http-free.example.com",
].map((url) => [url, "no-obvious-signals"]);

/** Deceptive addresses the current rules miss. Moving one up to DECEPTIVE is progress. */
export const KNOWN_MISSES: string[] = [
  // No brand, no hint: needs reputation data.
  "https://parcel-redelivery.example/track",
  // Brand appears only in the path.
  "https://example.com/paypal/login",
  // Brand is not on the list.
  "https://my-local-bank-login.example/",
];
