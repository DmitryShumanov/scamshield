import { describe, it, expect } from "vitest";
import { analyze } from "./analyzer";
import { BENIGN, DECEPTIVE, KNOWN_MISSES } from "./fixtures";

const ids = (url: string) => analyze(url).signals.map((s) => s.id);

describe("fixtures", () => {
  it.each(DECEPTIVE)("flags %s", (url, expected) => expect(analyze(url).status).toBe(expected));
  it.each(BENIGN)("stays calm about %s", (url, expected) =>
    expect(analyze(url).status).toBe(expected),
  );
  it.each(KNOWN_MISSES)("still misses %s", (url) =>
    expect(analyze(url).status).toBe("no-obvious-signals"),
  );
});

describe("input handling", () => {
  it.each([
    "javascript:alert(1)",
    "not a URL",
    "",
    "ftp://example.com",
    "name@example.com",
    "http://",
  ])("rejects %j", (raw) => expect(analyze(raw)).toEqual({ status: "unsupported", signals: [] }));
  it("accepts addresses without a scheme", () => {
    expect(analyze(" paypal.com ").destination?.domain).toBe("paypal.com");
    expect(analyze("paypa1.com:443/login").status).toBe("suspicious");
  });
});

describe("destination", () => {
  it("separates the owner's domain from what is put in front of it", () =>
    expect(analyze("https://paypal.com.secure-login.co.uk/").destination).toEqual({
      prefix: "paypal.com.",
      domain: "secure-login.co.uk",
    }));
  it("treats shared hosting customers as separate owners", () =>
    expect(analyze("https://someone.github.io/").destination?.domain).toBe("someone.github.io"));
  it("ignores login information", () =>
    expect(analyze("https://paypal.com@other.example/").destination?.domain).toBe("other.example"));
  it("offers a readable form of internationalized names", () =>
    expect(analyze("https://bücher.example/").destination).toEqual({
      prefix: "",
      domain: "xn--bcher-kva.example",
      unicode: "bücher.example",
    }));
  it("handles hosts without a registrable domain", () =>
    expect(analyze("http://localhost:3000/").destination).toEqual({
      prefix: "",
      domain: "localhost",
    }));
});

describe("signals", () => {
  it("detects IP and HTTP", () => expect(ids("http://127.0.0.1")).toEqual(["http", "ip"]));
  it("mentions brands in subdomains without alarm", () =>
    expect(ids("https://github.example.com/")).toEqual(["brand-subdomain"]));
  it("treats a regional brand in a subdomain as unusual", () =>
    expect(analyze("https://ukrposhta.example.com/").signals).toEqual([
      { id: "brand-subdomain", severity: "notice", brand: "Укрпошта", domain: "example.com" },
    ]));
  it("treats long tracking links as tracking, not fraud", () =>
    expect(ids("https://example.com/ls/click?upn=" + "a".repeat(600))).toEqual([
      "redirect-hidden",
      "long",
    ]));
  it("puts the most serious signal first", () =>
    expect(analyze("http://paypa1.com/").signals.map((s) => s.severity)).toEqual([
      "warning",
      "notice",
    ]));
  it("names the suspicious redirect target", () => {
    const [signal] = analyze(
      "https://example.com/?url=https://ok.example&next=https://paypa1.com",
    ).signals;
    expect(signal?.id).toBe("redirect-suspicious");
    expect(signal?.domain).toBe("paypa1.com");
  });
  it("ignores malformed redirect targets", () =>
    expect(ids("https://example.com/?url=https://[bad")).toEqual([]));
});
