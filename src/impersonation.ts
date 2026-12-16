import { BRANDS, CUSTOMER_SUBDOMAINS, LURE_WORDS, NOT_TYPOS, type Brand } from "./brands";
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

export type Impersonation = {
  brand: string;
  kind: "embedded" | "lookalike" | "lure" | "typo" | "mention" | "subdomain";
};

const words = (label: string) => label.split("-").filter(Boolean);
const hasLure = (parts: string[]) => parts.some((word) => LURE_WORDS.includes(word));

function isOfficial(brand: Brand, host: HostParts): boolean {
  return (
    brand.domains.includes(host.registrable) ||
    brand.domains.includes(host.parent) ||
    (!!brand.countryDomains &&
      brand.tokens.includes(host.name) &&
      /(?:^|\.)[a-z]{2}$/.test(host.suffix))
  );
}

/** "paypal.com" appearing as whole labels left of the real domain. */
function embedsDomain(brand: Brand, host: HostParts): boolean {
  const left = `.${host.subdomains.join(".")}.`;
  return brand.domains.some((domain) => left.includes(`.${domain}.`));
}

function inspectName(brand: Brand, token: string, name: string): Impersonation["kind"] | undefined {
  const parts = words(name);
  // Treating i and l as equal is too loose for short words: "appie" is not "apple".
  const mergeIL = token.length >= 6;
  const target = skeleton(token, mergeIL);
  if (
    token.length >= 5 &&
    parts.some((word) => word !== token && skeleton(word, mergeIL) === target)
  )
    return "lookalike";

  // "pay-pal" is the brand name with a hyphen slipped in.
  if (token.length >= 5 && parts.length > 1 && parts.join("") === token) return "lookalike";

  const glued = LURE_WORDS.some((l) => parts.includes(token + l) || parts.includes(l + token));
  // "paypal-com.example" imitates the full address, so "com" counts as a lure here.
  if (glued || (parts.includes(token) && (hasLure(parts) || parts.includes("com")))) return "lure";
  if (brand.commonWord) return undefined;

  if (name.includes(token)) {
    return LURE_WORDS.some((l) => name.replace(token, "-").includes(l)) ? "lure" : "mention";
  }
  if (skeleton(name, mergeIL).includes(target)) return "lookalike";
  if (parts.some((word) => !NOT_TYPOS.has(word) && isOneEditApart(word, token)))
    return hasLure(parts) ? "lure" : "typo";
  return undefined;
}

function inspectSubdomains(
  brand: Brand,
  token: string,
  host: HostParts,
): Impersonation["kind"] | undefined {
  const parts = host.subdomains.flatMap(words);
  const mergeIL = token.length >= 6;
  const target = skeleton(token, mergeIL);
  if (
    token.length >= 5 &&
    parts.some((word) => word !== token && skeleton(word, mergeIL) === target)
  )
    return "lookalike";
  if (!parts.includes(token)) return undefined;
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
    if (embedsDomain(brand, host)) found.push({ brand: brand.name, kind: "embedded" });
    for (const token of brand.tokens) {
      const kind = inspectName(brand, token, host.name) ?? inspectSubdomains(brand, token, host);
      if (kind) found.push({ brand: brand.name, kind });
    }
  }
  const order = ["embedded", "lookalike", "lure", "typo", "mention", "subdomain"];
  return found.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))[0];
}
