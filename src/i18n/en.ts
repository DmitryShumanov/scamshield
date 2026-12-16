import type { Assessment, Severity, SignalId } from "../analyzer";

type Details = { brand: string; domain: string };
export type Messages = {
  ui: {
    tagline: string;
    inputLabel: string;
    button: string;
    ready: string;
    destination: string;
    displayedAs: (name: string) => string;
    disclaimer: string;
  };
  severity: Record<Severity, string>;
  verdicts: Record<Assessment["status"], { title: string; advice: string }>;
  signals: Record<SignalId, (details: Details) => string>;
};

export const en: Messages = {
  ui: {
    tagline: "Inspect a link without opening it.",
    inputLabel: "Website address",
    button: "Check link",
    ready: "Ready to check",
    destination: "The website in this address is",
    displayedAs: (name) => `Displayed as ${name}`,
    disclaimer: "Local checks only. No result guarantees safety.",
  },
  severity: { warning: "Warning", notice: "Notice", info: "Info" },
  verdicts: {
    unsupported: {
      title: "Cannot inspect this address",
      advice: "Enter a website address, such as example.com/page.",
    },
    "no-obvious-signals": {
      title: "No obvious URL warning signs",
      advice:
        "This does not prove the site is safe. Check that the domain above is the one you expect.",
    },
    caution: {
      title: "Check this link carefully",
      advice:
        "Verify the sender and the domain above before entering passwords or payment details.",
    },
    suspicious: {
      title: "Strong warning signs",
      advice:
        "Do not enter passwords or payment details. Open the official site yourself instead of using this link.",
    },
  },
  signals: {
    http: () => "This link uses HTTP, which does not itself encrypt the connection.",
    userinfo: ({ domain }) =>
      `The text before the @ sign is login information, not the website. The link actually leads to ${domain}.`,
    "brand-embedded": ({ brand, domain }) =>
      `The address shows a ${brand} domain at the start, but the real domain is ${domain}.`,
    "brand-lookalike": ({ brand, domain }) =>
      `The address is written to look like ${brand}. The real domain is ${domain}.`,
    "brand-lure": ({ brand, domain }) =>
      `The address combines a name like ${brand} with words or endings meant to look official. The real domain is ${domain}, which is not on our list of ${brand} domains.`,
    "brand-typo": ({ brand }) =>
      `The domain is one character away from ${brand}. This can be a coincidence, so check the spelling.`,
    "brand-mention": ({ brand }) =>
      `The domain contains the name ${brand} but is not on our list of ${brand} domains. Fan sites and partners do this too.`,
    "brand-subdomain": ({ brand, domain }) =>
      `The address mentions ${brand}, but the site is run by the owner of ${domain}.`,
    "mixed-scripts": () =>
      "The domain mixes letters from different alphabets that can look identical.",
    idn: () =>
      "The domain uses internationalized characters. This is normal for many languages, but check the spelling.",
    ip: () => "The address uses an IP number instead of a domain name.",
    "lure-words": () =>
      "The domain name is built from words like “secure” and “login” and does not say who runs it.",
    shortener: () =>
      "This is a shortened link, so its final destination is hidden and has not been verified.",
    long: () =>
      "This unusually long address is difficult to inspect. Legitimate tracking links can also be long.",
    redirect: ({ domain }) =>
      `This link may send you on to a different site: ${domain}. That site has not been checked.`,
    "redirect-suspicious": ({ domain }) =>
      `This link may send you on to ${domain}, an address that itself has strong warning signs.`,
    "redirect-hidden": () =>
      "This is a click-tracking link. Its final destination is hidden and has not been verified.",
    "redirect-possible": () => "This link may redirect elsewhere.",
  },
};
