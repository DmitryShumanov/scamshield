import { describe, it, expect } from "vitest";
import { analyze } from "./analyzer";
describe("local URL analysis", () => {
  it("does not guarantee safety", () =>
    expect(analyze("https://example.com").status).toBe("no-obvious-signals"));
  it("rejects unsupported input", () => {
    expect(analyze("javascript:alert(1)").status).toBe("unsupported");
    expect(analyze("not a URL").status).toBe("unsupported");
  });
  it("detects disguised host", () =>
    expect(analyze("https://example.com@other.example").signals.map((s) => s.id)).toContain(
      "userinfo",
    ));
  it("detects IP and HTTP", () =>
    expect(analyze("http://127.0.0.1").signals.map((s) => s.id)).toEqual(["http", "ip"]));
  it("detects internationalized domains", () =>
    expect(analyze("https://bücher.example").signals.map((s) => s.id)).toContain("idn"));
  it("detects tracking without claiming fraud", () =>
    expect(
      analyze("https://example.com/ls/click?upn=" + "a".repeat(600)).signals.map((s) => s.id),
    ).toEqual(["long", "redirect"]));
  it("detects redirect query parameters", () =>
    expect(
      analyze("https://example.com/?target=https://other.example").signals.map((s) => s.id),
    ).toContain("redirect"));
});
