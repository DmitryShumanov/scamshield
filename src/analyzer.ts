export type Signal = { id: string; severity: "notice" | "warning"; explanation: string };
export type Assessment = {
  status: "unsupported" | "no-obvious-signals" | "caution";
  signals: Signal[];
};
export function analyze(raw: string): Assessment {
  const signals: Signal[] = [];
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { status: "unsupported", signals };
  }
  if (!["http:", "https:"].includes(url.protocol)) return { status: "unsupported", signals };
  const add = (id: string, severity: Signal["severity"], explanation: string) =>
    signals.push({ id, severity, explanation });
  if (url.protocol === "http:")
    add("http", "notice", "This link uses HTTP, which does not itself encrypt the connection.");
  if (url.username || url.password)
    add(
      "userinfo",
      "warning",
      "The address contains login information before the actual host, which can disguise the destination.",
    );
  if (url.hostname.split(".").some((label) => label.startsWith("xn--")))
    add(
      "idn",
      "notice",
      "The domain uses internationalized characters. Check the spelling carefully; this can also be legitimate.",
    );
  if (/^\d+\.\d+\.\d+\.\d+$/.test(url.hostname) || url.hostname.startsWith("["))
    add("ip", "notice", "The address uses an IP number instead of a domain name.");
  if (url.href.length > 500)
    add(
      "long",
      "notice",
      "This unusually long address is difficult to inspect. Legitimate tracking links can also be long.",
    );
  if (
    /\/(?:ls\/click|redirect|out)(?:\/|$)/i.test(url.pathname) ||
    [...url.searchParams.keys()].some((k) =>
      /^(url|redirect|redirect_uri|target|destination)$/i.test(k),
    )
  )
    add(
      "redirect",
      "notice",
      "This link may redirect elsewhere. Its final destination has not been verified.",
    );
  return { status: signals.length ? "caution" : "no-obvious-signals", signals };
}
