import { parse } from "tldts";
import { SHORTENERS, STRONG_LURE_WORDS } from "./brands";
import { findImpersonation, type Impersonation } from "./impersonation";
import { decodeLabel, mixesScripts } from "./text";

/** `info` is context and never changes the verdict. */
export type Severity = "info" | "notice" | "warning";
export type Signal = { id: string; severity: Severity; explanation: string };
export type Destination = {
  /** Hostname split so the interface can emphasise the part that identifies the owner. */
  prefix: string;
  domain: string;
  /** Readable form of an internationalized hostname, when it differs. */
  unicode?: string;
};
export type Assessment = {
  status: "unsupported" | "no-obvious-signals" | "caution" | "suspicious";
  destination?: Destination;
  signals: Signal[];
};

const REDIRECT_PARAMS = new Set([
  "continue",
  "dest",
  "destination",
  "goto",
  "link",
  "next",
  "out",
  "q",
  "redir",
  "redirect",
  "redirect_to",
  "redirect_uri",
  "redirect_url",
  "redirecturl",
  "return",
  "return_to",
  "returnto",
  "returnurl",
  "target",
  "to",
  "u",
  "url",
]);

/** Accepts full addresses and bare ones such as "example.com/path". */
function parseAddress(raw: string): URL | undefined {
  const text = raw.trim();
  const bare = /^[^\s/?#@:]+\.[^\s/?#@:]+(?::\d+)?(?:[/?#]|$)/.test(text);
  try {
    const url = new URL(bare ? `https://${text}` : text);
    return ["http:", "https:"].includes(url.protocol) ? url : undefined;
  } catch {
    return undefined;
  }
}

function inspectHost(url: URL) {
  const hostname = url.hostname.replace(/\.$/, "");
  const shared = parse(hostname, { allowPrivateDomains: true });
  const domain = shared.domain ?? hostname;
  const prefix = hostname.slice(0, hostname.length - domain.length);
  const decode = (host: string) => host.split(".").map(decodeLabel).join(".");
  const unicode = decode(hostname);
  return {
    hostname,
    domain,
    isIp: shared.isIp === true,
    unicode,
    destination: {
      prefix,
      domain,
      ...(unicode === hostname ? {} : { unicode }),
    } satisfies Destination,
    parts: shared.domain
      ? {
          registrable: domain,
          parent: parse(hostname).domain ?? domain,
          name: decode(shared.domainWithoutSuffix ?? ""),
          suffix: shared.publicSuffix ?? "",
          subdomains: decode(prefix).split(".").filter(Boolean),
        }
      : undefined,
  };
}

/** Destinations named in the query string that belong to somebody else. */
function externalRedirects(url: URL, domain: string): URL[] {
  const isOAuth = url.searchParams.has("client_id");
  const found: URL[] = [];
  for (const [key, value] of url.searchParams) {
    const name = key.toLowerCase();
    if (!REDIRECT_PARAMS.has(name)) continue;
    // OAuth requires redirect_uri, and the provider checks it against a registered list.
    if (isOAuth && name === "redirect_uri") continue;
    if (!/^(?:https?:)?[\\/]{2}/i.test(value.trim())) continue;
    try {
      const target = new URL(value.trim(), url);
      if (inspectHost(target).domain !== domain) found.push(target);
    } catch {
      // Not an address after all.
    }
  }
  return found;
}

function describeImpersonation({ brand, kind }: Impersonation, domain: string): Signal {
  const owner = `The real domain is ${domain}`;
  switch (kind) {
    case "embedded":
      return {
        id: "brand-embedded",
        severity: "warning",
        explanation: `The address shows a ${brand} domain at the start, but that part is only a subdomain. ${owner}.`,
      };
    case "lookalike":
      return {
        id: "brand-lookalike",
        severity: "warning",
        explanation: `The address uses characters that make it look like ${brand}. ${owner}.`,
      };
    case "lure":
      return {
        id: "brand-lure",
        severity: "warning",
        explanation: `The address combines a name like ${brand} with words that urge you to sign in or act. ${owner}, which is not on our list of ${brand} domains.`,
      };
    case "typo":
      return {
        id: "brand-typo",
        severity: "notice",
        explanation: `The domain is one character away from ${brand}. This can be a coincidence, so check the spelling.`,
      };
    case "mention":
      return {
        id: "brand-mention",
        severity: "notice",
        explanation: `The domain contains the name ${brand} but is not on our list of ${brand} domains. Fan sites and partners do this too.`,
      };
    case "subdomain":
      return {
        id: "brand-subdomain",
        severity: "info",
        explanation: `The address mentions ${brand}, but the site is run by the owner of ${domain}.`,
      };
  }
}

export function analyze(raw: string): Assessment {
  const url = parseAddress(raw);
  if (!url) return { status: "unsupported", signals: [] };
  return assess(url, true);
}

function assess(url: URL, followRedirects: boolean): Assessment {
  const host = inspectHost(url);
  const signals: Signal[] = [];
  const add = (id: string, severity: Severity, explanation: string) =>
    signals.push({ id, severity, explanation });

  if (url.protocol === "http:")
    add("http", "notice", "This link uses HTTP, which does not itself encrypt the connection.");
  if (url.username || url.password)
    add(
      "userinfo",
      "warning",
      `The text before the @ sign is login information, not the website. The link actually leads to ${host.hostname}.`,
    );

  const impersonation = host.parts && findImpersonation(host.parts);
  if (impersonation) signals.push(describeImpersonation(impersonation, host.domain));

  if (host.unicode !== host.hostname) {
    if (host.unicode.split(".").some(mixesScripts))
      add(
        "mixed-scripts",
        "warning",
        "The domain mixes letters from different alphabets that can look identical.",
      );
    else
      add(
        "idn",
        "info",
        "The domain uses internationalized characters. This is normal for many languages, but check the spelling.",
      );
  }
  if (host.isIp) add("ip", "notice", "The address uses an IP number instead of a domain name.");
  if (
    !impersonation &&
    (host.parts?.name.split("-") ?? []).filter((word) => STRONG_LURE_WORDS.has(word)).length >= 2
  )
    add(
      "lure-words",
      "notice",
      "The domain name is built from words like “secure” and “login” and does not say who runs it.",
    );
  if (SHORTENERS.has(host.domain))
    add(
      "shortener",
      "notice",
      "This is a shortened link, so its final destination is hidden and has not been verified.",
    );
  if (url.href.length > 500)
    add(
      "long",
      "info",
      "This unusually long address is difficult to inspect. Legitimate tracking links can also be long.",
    );

  if (followRedirects) {
    const targets = externalRedirects(url, host.domain);
    const bad = targets.find((target) => assess(target, false).status === "suspicious");
    const target = bad ?? targets[0];
    if (target) {
      const name = inspectHost(target).hostname;
      if (bad)
        add(
          "redirect-suspicious",
          "warning",
          `This link may send you on to ${name}, an address that itself has strong warning signs.`,
        );
      else
        add(
          "redirect",
          "notice",
          `This link may send you on to a different site: ${name}. That site has not been checked.`,
        );
    } else if (/\/ls\/click(?:\/|$)/i.test(url.pathname))
      add(
        "redirect",
        "notice",
        "This is a click-tracking link. Its final destination is hidden and has not been verified.",
      );
    else if (/\/(?:redirect|out)(?:\/|$)/i.test(url.pathname))
      add("redirect", "info", "This link may redirect elsewhere.");
  }

  const rank: Record<Severity, number> = { warning: 0, notice: 1, info: 2 };
  signals.sort((a, b) => rank[a.severity] - rank[b.severity]);
  const top = signals[0]?.severity;
  return {
    status: top === "warning" ? "suspicious" : top === "notice" ? "caution" : "no-obvious-signals",
    destination: host.destination,
    signals,
  };
}
