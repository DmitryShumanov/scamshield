import { BRANDS, type Brand } from "./brands";
import {
  COUNTRY_HINTS,
  CUSTOMER_SUBDOMAINS,
  LURE_WORDS,
  NOT_TYPOS,
  OPEN_COUNTRY_TLDS,
} from "./brands/words";
import { isOneEditApart, skeleton } from "./text";

/** A hostname split around its registrable domain, with labels already decoded to Unicode. */
export type HostParts = {
  /** Domain someone had to register, or the customer name on shared hosting. */
  registrable: string;
  /** The same, ignoring shared hosting rules: "github.io" rather than "someone.github.io". */
  parent: string;
  /** The registrable domain without its public suffix. */
  name: string;
  suffix: string;
  /** Labels to the left of the registrable domain. */
  subdomains: string[];
};

type Kind = "embedded" | "lookalike" | "lure" | "typo" | "mention" | "subdomain";
export type Impersonation = { brand: Brand; kind: Kind };

const words = (label: string) => label.split("-").filter(Boolean);
/** Ignores digits, so "platnosc8512" still reads as "platnosc". */
const hasLure = (parts: string[]) =>
  parts.some((word) => LURE_WORDS.includes(word.replace(/\d+/g, "")));

function isOfficial(brand: Brand, host: HostParts): boolean {
  const tld = host.suffix.split(".").at(-1) ?? "";
  return (
    brand.domains.includes(host.registrable) ||
    brand.domains.includes(host.parent) ||
    (!!brand.countryDomains &&
      brand.tokens.includes(host.name) &&
      tld.length === 2 &&
      !OPEN_COUNTRY_TLDS.has(tld))
  );
}

/**
 * Finds an official domain that the address continues after: "paypal.com.example.net" but also
 * "olx.pl-offer123.example", where the part people read ends in the middle of a label.
 */
function embedsDomain(brand: Brand, host: HostParts): boolean {
  const full = [...host.subdomains, host.name, host.suffix].join(".");
  const local = brand.countryDomains
    ? brand.tokens.flatMap((token) => COUNTRY_HINTS.map((tld) => `${token}.${tld}`))
    : [];
  return [...brand.domains, ...local].some((domain) => {
    for (let at = full.indexOf(domain); at >= 0; at = full.indexOf(domain, at + 1)) {
      const before = full[at - 1];
      const after = full[at + domain.length];
      if ((!before || /[.-]/.test(before)) && after && /[.\d-]/.test(after)) return true;
    }
    return false;
  });
}

type Run = { text: string; rest: string[] };

/** Neighbouring words read as one, so "nova-poshta-login" yields "novaposhta" plus "login". */
function runs(parts: string[]): Run[] {
  return parts.flatMap((_, start) =>
    parts.slice(start).map((_, length) => ({
      text: parts.slice(start, start + length + 1).join(""),
      rest: [...parts.slice(0, start), ...parts.slice(start + length + 1)],
    })),
  );
}

function looksLike(found: Run[], token: string): boolean {
  // Treating i and l as equal is too loose for short words: "appie" is not "apple".
  const mergeIL = token.length >= 6;
  const target = skeleton(token, mergeIL);
  return (
    token.length >= 5 &&
    found.some(({ text }) => text !== token && skeleton(text, mergeIL) === target)
  );
}

function isGluedToLure(parts: string[], token: string): boolean {
  return LURE_WORDS.some(
    (lure) =>
      parts.includes(token + lure) ||
      // Short tokens double as word endings: "account" + "ing".
      (token.length >= 4 && parts.includes(lure + token)),
  );
}

function inspectName(brand: Brand, token: string, name: string): Kind | undefined {
  const parts = words(name);
  const found = runs(parts);
  if (looksLike(found, token)) return "lookalike";

  const exact = found.find((run) => run.text === token);
  if (isGluedToLure(parts, token) || (exact && hasLure(exact.rest))) return "lure";
  // "paypal-com" and "olx-ua" imitate the full address.
  if (exact?.rest.includes("com")) return "lure";
  const country = exact?.rest.some((word) => COUNTRY_HINTS.includes(word));
  if (country) return brand.commonWord ? "mention" : "lure";
  // "pay-pal" is the brand name with a hyphen slipped in.
  const officialHyphen = brand.domains.some((domain) => {
    const own = domain.split(".")[0] ?? "";
    return own.includes("-") && own.replace(/-/g, "") === token;
  });
  if (exact?.rest.length === 0 && parts.length > 1 && !officialHyphen) return "lookalike";
  if (brand.commonWord) return undefined;
  if (exact) return "mention";
  if (brand.wholeWord) return undefined;

  const squashed = parts.join("");
  if (squashed.includes(token)) {
    const rest = squashed.replace(token, "-");
    return LURE_WORDS.some((lure) => rest.includes(lure)) ? "lure" : "mention";
  }
  const mergeIL = token.length >= 6;
  if (skeleton(squashed, mergeIL).includes(skeleton(token, mergeIL))) return "lookalike";
  const typo = found.find(({ text }) => !NOT_TYPOS.has(text) && isOneEditApart(text, token));
  if (typo) return hasLure(typo.rest) ? "lure" : "typo";
  return undefined;
}

function inspectSubdomains(brand: Brand, token: string, host: HostParts): Kind | undefined {
  const found = host.subdomains.flatMap((label) => runs(words(label)));
  if (looksLike(found, token)) return "lookalike";
  if (host.subdomains.some((label) => isGluedToLure(words(label), token))) return "lure";
  if (!found.some((run) => run.text === token)) return undefined;
  if (hasLure(words(host.name))) return "lure";
  return brand.commonWord ? undefined : "subdomain";
}

/** Finds the first brand this host appears to imitate, strongest evidence first. */
export function findImpersonation(parts: HostParts): Impersonation | undefined {
  // Where customers pick the subdomain, that subdomain is the name worth inspecting.
  const customer = CUSTOMER_SUBDOMAINS.has(parts.parent) ? parts.subdomains.at(-1) : undefined;
  const host = customer
    ? { ...parts, name: customer, subdomains: parts.subdomains.slice(0, -1) }
    : parts;
  const owner = BRANDS.find((brand) => isOfficial(brand, host));
  // A brand's own site may mention other brands, such as "paypal" on a Google support host.
  if (owner && !CUSTOMER_SUBDOMAINS.has(host.parent)) return undefined;
  const found: Impersonation[] = [];
  for (const brand of BRANDS) {
    if (brand === owner) continue;
    if (embedsDomain(brand, host)) found.push({ brand, kind: "embedded" });
    for (const token of brand.tokens) {
      const kind = inspectName(brand, token, host.name) ?? inspectSubdomains(brand, token, host);
      if (kind) found.push({ brand, kind });
    }
  }
  const order: Kind[] = ["embedded", "lookalike", "lure", "typo", "mention", "subdomain"];
  return found.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))[0];
}
