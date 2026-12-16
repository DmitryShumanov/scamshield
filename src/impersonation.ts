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
const LURES = new Set(LURE_WORDS);
const hasLure = (parts: string[]) => parts.some((word) => LURES.has(word.replace(/\d+/g, "")));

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

type Run = { text: string; rest: string[]; strict: string; loose: string };
/** A hostname label prepared once, because every brand is compared with it. */
type Label = { parts: string[]; runs: Run[]; squashed: Run };

const MAX_RUN_WORDS = 4;
const MAX_RUN_LENGTH = 24;

/**
 * Reads neighbouring words as one, so "nova-poshta-login" yields "novaposhta" plus "login".
 * Runs longer than any brand are skipped to keep addresses full of hyphens cheap.
 */
function readLabel(label: string): Label {
  const parts = words(label);
  const run = (start: number, end: number): Run => {
    const text = parts.slice(start, end).join("");
    return {
      text,
      rest: [...parts.slice(0, start), ...parts.slice(end)],
      strict: skeleton(text, false),
      loose: skeleton(text, true),
    };
  };
  const squashed = run(0, parts.length);
  const runs = [squashed];
  for (let start = 0; start < parts.length; start++) {
    let length = 0;
    for (let end = start + 1; end <= Math.min(parts.length, start + MAX_RUN_WORDS); end++) {
      length += parts[end - 1]?.length ?? 0;
      if (length > MAX_RUN_LENGTH) break;
      if (end - start < parts.length) runs.push(run(start, end));
    }
  }
  return { parts, runs, squashed };
}

/** Treating i and l as equal is too loose for short words: "appie" is not "apple". */
const mergesIL = (token: string) => token.length >= 6;
const shape = (run: Run, token: string) => (mergesIL(token) ? run.loose : run.strict);

const tokenShapes = new Map<string, string>();
function tokenShape(token: string): string {
  let result = tokenShapes.get(token);
  if (result === undefined) tokenShapes.set(token, (result = skeleton(token, mergesIL(token))));
  return result;
}

function looksLike(runs: Run[], token: string): boolean {
  if (token.length < 5) return false;
  const target = tokenShape(token);
  return runs.some((run) => run.text !== token && shape(run, token) === target);
}

function isGluedToLure(parts: string[], token: string): boolean {
  return parts.some(
    (part) =>
      (part.startsWith(token) && LURES.has(part.slice(token.length))) ||
      // Short tokens double as word endings: "account" + "ing".
      (token.length >= 4 && part.endsWith(token) && LURES.has(part.slice(0, -token.length))),
  );
}

function inspectName(brand: Brand, token: string, name: Label): Kind | undefined {
  const { parts, runs, squashed } = name;
  if (looksLike(runs, token)) return "lookalike";

  const exact = runs.find((run) => run.text === token);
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

  if (squashed.text.includes(token)) {
    const rest = squashed.text.replace(token, "-");
    return LURE_WORDS.some((lure) => rest.includes(lure)) ? "lure" : "mention";
  }
  if (shape(squashed, token).includes(tokenShape(token))) return "lookalike";
  const typo = runs.find(({ text }) => !NOT_TYPOS.has(text) && isOneEditApart(text, token));
  if (typo) return hasLure(typo.rest) ? "lure" : "typo";
  return undefined;
}

function inspectSubdomains(
  brand: Brand,
  token: string,
  name: Label,
  subdomains: Label[],
): Kind | undefined {
  if (subdomains.some(({ runs }) => looksLike(runs, token))) return "lookalike";
  if (subdomains.some(({ parts }) => isGluedToLure(parts, token))) return "lure";
  if (!subdomains.some(({ runs }) => runs.some((run) => run.text === token))) return undefined;
  if (hasLure(name.parts)) return "lure";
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
  const name = readLabel(host.name);
  const subdomains = host.subdomains.map(readLabel);
  const found: Impersonation[] = [];
  for (const brand of BRANDS) {
    if (brand === owner) continue;
    if (embedsDomain(brand, host)) found.push({ brand, kind: "embedded" });
    for (const token of brand.tokens) {
      const kind =
        inspectName(brand, token, name) ?? inspectSubdomains(brand, token, name, subdomains);
      if (kind) found.push({ brand, kind });
    }
  }
  const order: Kind[] = ["embedded", "lookalike", "lure", "typo", "mention", "subdomain"];
  return found.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))[0];
}
