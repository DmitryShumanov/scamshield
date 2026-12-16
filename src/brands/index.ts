import { GLOBAL } from "./global";
import { MOLDOVA } from "./md";
import { POLAND } from "./pl";
import { ROMANIA } from "./ro";
import { UKRAINE } from "./ua";

export type { Brand } from "./types";

/**
 * Every list is always active: phishing ignores borders. Each entry needs its legitimate domains,
 * otherwise real sites get flagged. Add fixtures for both sides when extending a list.
 */
export const BRANDS = [...GLOBAL, ...ROMANIA, ...MOLDOVA, ...UKRAINE, ...POLAND];
