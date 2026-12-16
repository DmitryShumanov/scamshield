import { parse } from "tldts";
import { SHORTENERS, STRONG_LURE_WORDS } from "./brands/words";
import { findImpersonation, type Impersonation } from "./impersonation";
import { decodeLabel, mixesScripts } from "./text";

/** `info` is context and never changes the verdict. */
export type Severity = "info" | "notice" | "warning";
/** Language-neutral: `explain` in ./i18n turns a signal into text. */
export type Signal = { id: SignalId; severity: Severity } & SignalDetails;
export type SignalDetails = { brand?: string; domain?: string };
export type SignalId =
  | "http"
  | "userinfo"
  | "brand-embedded"
  | "brand-lookalike"
  | "brand-lure"
  | "brand-typo"
  | "brand-mention"
  | "brand-subdomain"
  | "mixed-scripts"
  | "idn"
  | "ip"
  | "lure-words"
  | "shortener"
  | "long"
  | "redirect"
  | "redirect-suspicious"
  | "redirect-hidden"
  | "redirect-possible";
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

function impersonationSeverity({ brand, kind }: Impersonation): Severity {
  switch (kind) {
    case "embedded":
    case "lookalike":
    case "lure":
      return "warning";
    case "typo":
    case "mention":
      return "notice";
    case "subdomain":
      return brand.integrates ? "info" : "notice";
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
  const add = (id: SignalId, severity: Severity, details: SignalDetails = {}) =>
    signals.push({ id, severity, ...details });

  if (url.protocol === "http:") add("http", "notice");
  if (url.username || url.password) add("userinfo", "warning", { domain: host.hostname });

  const impersonation = host.parts && findImpersonation(host.parts);
  if (impersonation)
    add(`brand-${impersonation.kind}`, impersonationSeverity(impersonation), {
      brand: impersonation.brand.name,
      domain: host.domain,
    });

  if (host.unicode !== host.hostname) {
    if (host.unicode.split(".").some(mixesScripts)) add("mixed-scripts", "warning");
    else add("idn", "info");
  }
  if (host.isIp) add("ip", "notice");
  if (
    !impersonation &&
    (host.parts?.name.split("-") ?? []).filter((word) => STRONG_LURE_WORDS.has(word)).length >= 2
  )
    add("lure-words", "notice");
  if (SHORTENERS.has(host.domain)) add("shortener", "notice");
  if (url.href.length > 500) add("long", "info");

  if (followRedirects) {
    const targets = externalRedirects(url, host.domain);
    const bad = targets.find((target) => assess(target, false).status === "suspicious");
    const target = bad ?? targets[0];
    if (target)
      add(bad ? "redirect-suspicious" : "redirect", bad ? "warning" : "notice", {
        domain: inspectHost(target).hostname,
      });
    else if (/\/ls\/click(?:\/|$)/i.test(url.pathname)) add("redirect-hidden", "notice");
    else if (/\/(?:redirect|out)(?:\/|$)/i.test(url.pathname)) add("redirect-possible", "info");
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
