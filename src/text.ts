/** Decodes one `xn--` label (RFC 3492). Browsers expose no API for this direction. */
export function decodeLabel(label: string): string {
  if (!label.startsWith("xn--")) return label;
  const encoded = label.slice(4);
  const split = encoded.lastIndexOf("-");
  const output = split > 0 ? [...encoded.slice(0, split)].map((c) => c.codePointAt(0) ?? 0) : [];
  let code = 128;
  let index = 0;
  let bias = 72;
  let position = split > 0 ? split + 1 : 0;
  while (position < encoded.length) {
    const start = index;
    for (let weight = 1, k = 36; ; k += 36) {
      const digit = "abcdefghijklmnopqrstuvwxyz0123456789".indexOf(encoded[position++] ?? "!");
      if (digit < 0) return label;
      index += digit * weight;
      const threshold = Math.min(Math.max(k - bias, 1), 26);
      if (digit < threshold) break;
      weight *= 36 - threshold;
    }
    const length = output.length + 1;
    let delta = Math.floor((index - start) / (start === 0 ? 700 : 2));
    delta += Math.floor(delta / length);
    let k = 0;
    for (; delta > 455; k += 36) delta = Math.floor(delta / 35);
    bias = k + Math.floor((36 * delta) / (delta + 38));
    code += Math.floor(index / length);
    index %= length;
    if (code > 0x10ffff) return label;
    output.splice(index++, 0, code);
  }
  return String.fromCodePoint(...output);
}

const LOOKALIKES: Record<string, string> = {
  // Digits
  "0": "o",
  "1": "l",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  // Cyrillic
  а: "a",
  в: "b",
  с: "c",
  ԁ: "d",
  е: "e",
  һ: "h",
  і: "i",
  ј: "j",
  к: "k",
  ӏ: "l",
  м: "m",
  п: "n",
  о: "o",
  р: "p",
  ѕ: "s",
  т: "t",
  ԝ: "w",
  х: "x",
  у: "y",
  // Greek
  α: "a",
  ε: "e",
  ι: "i",
  κ: "k",
  ν: "v",
  ο: "o",
  ρ: "p",
  τ: "t",
  υ: "u",
  χ: "x",
  // Latin letters that do not decompose
  ı: "i",
  ł: "l",
  ø: "o",
  ɡ: "g",
};

/**
 * Reduces text to how it looks at a glance, so "paypa1" and "pаypal" both become "paypal".
 * With `mergeIL`, i and l are also treated as the same letter.
 */
export function skeleton(text: string, mergeIL: boolean): string {
  const plain = [...text.normalize("NFD").replace(/\p{M}/gu, "")]
    .map((c) => LOOKALIKES[c] ?? c)
    .join("")
    .replace(/rn/g, "m")
    .replace(/vv/g, "w");
  return mergeIL ? plain.replace(/i/g, "l") : plain;
}

/** True when a label mixes Latin with Cyrillic or Greek letters, which real names rarely do. */
export function mixesScripts(label: string): boolean {
  return /\p{Script=Latin}/u.test(label) && /[\p{Script=Cyrillic}\p{Script=Greek}]/u.test(label);
}

/** True when the strings differ by one insertion, deletion, substitution or adjacent swap. */
export function isOneEditApart(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) {
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}
