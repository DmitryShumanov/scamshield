import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { analyze } from "../analyzer";
import { en } from "./en";
import { explain, LOCALES, pickLocale, type Locale } from "./index";

const details = { brand: "BRAND", domain: "domain.example" };
const locales = Object.keys(LOCALES) as Locale[];

describe("pickLocale", () => {
  it("matches the base language and falls back to English", () => {
    expect(pickLocale(["ro-MD"])).toBe("ro");
    expect(pickLocale(["de", "uk_UA"])).toBe("uk");
    expect(pickLocale(["constructor"])).toBe("en");
    expect(pickLocale([])).toBe("en");
  });
});

describe.each(locales)("%s", (locale) => {
  const messages = LOCALES[locale];
  it("mentions the same details as English in every explanation", () => {
    for (const id of Object.keys(en.signals) as (keyof typeof en.signals)[]) {
      const [original, translated] = [en.signals[id](details), messages.signals[id](details)];
      expect(translated).not.toBe("");
      for (const value of Object.values(details))
        expect(translated.includes(value), `${id}: ${value}`).toBe(original.includes(value));
      if (locale !== "en") expect(translated).not.toBe(original);
    }
    expect(messages.ui.displayedAs("name")).toContain("name");
  });
  it("has a store description within Chrome's limit", () => {
    const file = JSON.parse(readFileSync(`public/_locales/${locale}/messages.json`, "utf8"));
    expect(file.description.message.length).toBeLessThanOrEqual(132);
    expect(file.action.message).toBeTruthy();
  });
});

it("explains a signal in the chosen language", () => {
  const [signal] = analyze("https://olx.ro-plata.example/").signals;
  expect(signal && explain(signal, LOCALES.ro)).toContain("ro-plata.example");
});
