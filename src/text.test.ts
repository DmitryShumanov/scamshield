import { describe, it, expect } from "vitest";
import { decodeLabel, isOneEditApart, mixesScripts, skeleton } from "./text";

describe("decodeLabel", () => {
  // The URL parser encodes, so decoding its output must give back the original.
  it.each([
    "bücher",
    "пример",
    "münchen-ost",
    "例え",
    "παράδειγμα",
    "аррӏе",
    "españa",
    "한국",
    "😀",
  ])("round-trips %s", (label) =>
    expect(decodeLabel(new URL(`https://${label}.example`).hostname.split(".")[0] ?? "")).toBe(
      label,
    ),
  );
  it("leaves plain and malformed labels alone", () => {
    expect(decodeLabel("example")).toBe("example");
    expect(decodeLabel("xn--!")).toBe("xn--!");
    expect(decodeLabel("xn--99999999")).toBe("xn--99999999");
  });
});

describe("skeleton", () => {
  it("collapses characters that look alike", () => {
    expect(skeleton("paypa1", false)).toBe("paypal");
    expect(skeleton("rnicrosoft", false)).toBe("microsoft");
    expect(skeleton("gïthub", false)).toBe("github");
  });
  it("merges i and l only on request", () => {
    expect(skeleton("paypai", true)).toBe(skeleton("paypal", true));
    expect(skeleton("appie", false)).not.toBe(skeleton("apple", false));
  });
});

describe("isOneEditApart", () => {
  it.each([
    ["gooogle", "google"],
    ["gogle", "google"],
    ["googke", "google"],
    ["googel", "google"],
  ])("accepts %s", (a, b) => expect(isOneEditApart(a, b)).toBe(true));
  it.each([
    ["google", "google"],
    ["goooogle", "google"],
    ["goolge1", "google"],
    ["gmail", "google"],
  ])("rejects %s", (a, b) => expect(isOneEditApart(a, b)).toBe(false));
});

describe("mixesScripts", () => {
  it("flags Latin mixed with Cyrillic or Greek only", () => {
    expect(mixesScripts("pаypal")).toBe(true);
    expect(mixesScripts("пример")).toBe(false);
    expect(mixesScripts("bücher")).toBe(false);
  });
});
