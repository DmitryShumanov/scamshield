export type Brand = {
  name: string;
  /** Lowercase words that identify the brand inside a hostname. */
  tokens: string[];
  /** Registrable domains known to belong to the brand. */
  domains: string[];
  /**
   * The token is an ordinary word or very short ("apple", "dhl"), so it only counts as a whole
   * word, and only next to something else suspicious.
   */
  commonWord?: boolean;
  /** The brand runs many country sites, so the bare name under a country TLD is expected. */
  countryDomains?: boolean;
};

/**
 * Frequently impersonated brands. Deliberately short: each entry needs its legitimate domains
 * listed, otherwise real sites get flagged. Add fixtures for both sides when extending it.
 */
export const BRANDS: Brand[] = [
  {
    name: "PayPal",
    tokens: ["paypal"],
    domains: ["paypal.com", "paypal.me", "paypalobjects.com", "paypal-community.com"],
  },
  {
    name: "Google",
    tokens: ["google"],
    domains: [
      "google.com",
      "google-analytics.com",
      "googleadservices.com",
      "googleapis.com",
      "googleblog.com",
      "googlemail.com",
      "googlesource.com",
      "googlesyndication.com",
      "googletagmanager.com",
      "googleusercontent.com",
      "googlevideo.com",
      "withgoogle.com",
    ],
    countryDomains: true,
  },
  {
    name: "Microsoft",
    tokens: ["microsoft"],
    domains: [
      "microsoft.com",
      "microsoft365.com",
      "microsoftonline.com",
      "microsoftstore.com",
      "onmicrosoft.com",
    ],
  },
  { name: "Apple", tokens: ["apple"], domains: ["apple.com"], commonWord: true },
  { name: "iCloud", tokens: ["icloud"], domains: ["icloud.com"], commonWord: true },
  {
    name: "Amazon",
    tokens: ["amazon"],
    domains: ["amazon.com", "amazon.jobs", "amazon.science"],
    commonWord: true,
    countryDomains: true,
  },
  {
    name: "eBay",
    tokens: ["ebay"],
    domains: ["ebay.com"],
    commonWord: true,
    countryDomains: true,
  },
  {
    name: "Facebook",
    tokens: ["facebook"],
    domains: ["facebook.com", "facebook.net", "facebookmail.com"],
  },
  {
    name: "Instagram",
    tokens: ["instagram"],
    domains: ["instagram.com", "cdninstagram.com"],
  },
  { name: "WhatsApp", tokens: ["whatsapp"], domains: ["whatsapp.com", "whatsapp.net"] },
  {
    name: "Telegram",
    tokens: ["telegram"],
    domains: ["telegram.org", "telegram.me"],
    commonWord: true,
  },
  {
    name: "Discord",
    tokens: ["discord"],
    domains: ["discord.com", "discord.gg", "discordapp.com", "discordstatus.com"],
    commonWord: true,
  },
  { name: "LinkedIn", tokens: ["linkedin"], domains: ["linkedin.com"] },
  {
    name: "GitHub",
    tokens: ["github"],
    // github.io is left out on purpose: anyone can publish there.
    domains: [
      "github.com",
      "github.blog",
      "github.dev",
      "githubassets.com",
      "githubstatus.com",
      "githubuniverse.com",
      "githubusercontent.com",
    ],
  },
  {
    name: "Netflix",
    tokens: ["netflix"],
    domains: ["netflix.com", "netflix.net", "netflixtechblog.com"],
  },
  {
    name: "Steam",
    tokens: ["steamcommunity", "steampowered"],
    domains: ["steamcommunity.com", "steampowered.com"],
  },
  { name: "Coinbase", tokens: ["coinbase"], domains: ["coinbase.com"] },
  { name: "Binance", tokens: ["binance"], domains: ["binance.com", "binance.us"] },
  { name: "MetaMask", tokens: ["metamask"], domains: ["metamask.io"] },
  {
    // Marked as a common word because of "revolution".
    name: "Revolut",
    tokens: ["revolut"],
    domains: ["revolut.com", "revolut.me"],
    commonWord: true,
  },
  {
    name: "Booking.com",
    tokens: ["booking"],
    domains: ["booking.com"],
    commonWord: true,
  },
  { name: "DHL", tokens: ["dhl"], domains: ["dhl.com", "dhl.de"], commonWord: true },
];

/** Brand-owned domains where customers choose the subdomain, so other brands still matter. */
export const CUSTOMER_SUBDOMAINS = new Set(["googleusercontent.com", "onmicrosoft.com"]);

/** Real words and unrelated companies that sit one edit away from a brand name. */
export const NOT_TYPOS = new Set([
  "finance",
  "goggle",
  "goggles",
  "goole",
  "payal",
  "paypay",
  "revolt",
]);

/** Words that push a visitor to sign in, pay or act. Harmless alone, telling next to a brand. */
export const LURE_WORDS = [
  "account",
  "accounts",
  "alert",
  "auth",
  "billing",
  "confirm",
  "customer",
  "help",
  "invoice",
  "login",
  "logon",
  "password",
  "payment",
  "payments",
  "recovery",
  "refund",
  "secure",
  "security",
  "service",
  "services",
  "signin",
  "support",
  "unlock",
  "update",
  "verification",
  "verify",
  "wallet",
];

/** Two of these in one domain name are worth a notice even when no brand is mentioned. */
export const STRONG_LURE_WORDS = new Set([
  "account",
  "confirm",
  "login",
  "password",
  "secure",
  "signin",
  "unlock",
  "update",
  "verification",
  "verify",
  "wallet",
]);

export const SHORTENERS = new Set([
  "bit.ly",
  "cutt.ly",
  "goo.gl",
  "is.gd",
  "ow.ly",
  "rb.gy",
  "rebrand.ly",
  "shorturl.at",
  "t.co",
  "t.ly",
  "tiny.cc",
  "tinyurl.com",
  "v.gd",
]);
