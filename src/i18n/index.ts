import type { Signal } from "../analyzer";
import { en, type Messages } from "./en";
import { pl } from "./pl";
import { ro } from "./ro";
import { ru } from "./ru";
import { uk } from "./uk";

export const LOCALES = { en, pl, ro, ru, uk };
export type Locale = keyof typeof LOCALES;

/** Picks the first supported language, so "ro-MD" becomes "ro" and unknown ones become "en". */
export function pickLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const code = language.toLowerCase().split(/[-_]/)[0] ?? "";
    if (Object.hasOwn(LOCALES, code)) return code as Locale;
  }
  return "en";
}

export function explain(signal: Signal, messages: Messages): string {
  return messages.signals[signal.id]({ brand: signal.brand ?? "", domain: signal.domain ?? "" });
}
