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

/**
 * Words that push a visitor to sign in, pay or collect something, as they appear in addresses.
 * Harmless alone, telling next to a brand. Ukrainian and Russian ones are transliterated.
 */
const LURES = {
  en: `account accounts alert auth billing confirm customer delivery help invoice login logon parcel
    password payment payments recovery refund secure security service services signin support tracking
    unlock update verification verify wallet`,
  ro: `actualizare amenda autentificare colet colete conectare confirmare cont curier factura livrare
    logare plata plati rambursare securitate siguranta suport verificare`,
  pl: `aktualizacja bezpieczenstwo doplata dostawa faktura konto kurier logowanie odbior oferta paczka
    paczki platnosc platnosci pomoc potwierdzenie przelew przesylka przesylki sklep weryfikacja
    zaloguj zwrot`,
  uk: `bezpeka dopomoga dopomoha dostava dostavka kabinet kartka oplata otrymaty perekaz pidtrymka
    pidtverdzhennya posylka splata vhid vkhid vyplata vyplaty`,
  ru: `oplatit podderzhka poluchit posilka vhod vozvrat`,
};
export const LURE_WORDS = Object.values(LURES).flatMap((list) => list.split(/\s+/));

/** Countries whose code is often glued to a brand to fake a local address, as in "olx-ua". */
export const COUNTRY_HINTS = ["md", "pl", "ro", "ua"];

/** Country TLDs open to anyone and popular with scammers: never assumed to be a local site. */
export const OPEN_COUNTRY_TLDS = new Set([
  "cc",
  "cf",
  "ga",
  "gd",
  "gq",
  "ml",
  "pw",
  "su",
  "tk",
  "to",
  "ws",
]);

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
