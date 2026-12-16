import type { Brand } from "./types";

export const POLAND: Brand[] = [
  {
    name: "PKO BP",
    tokens: ["ipko", "pkobp", "ipkobiznes"],
    domains: ["pkobp.pl", "ipko.pl", "ipkobiznes.pl"],
    wholeWord: true,
  },
  {
    name: "Pekao",
    tokens: ["pekao", "pekao24"],
    domains: ["pekao.com.pl", "pekao24.pl"],
    wholeWord: true,
  },
  {
    name: "mBank",
    tokens: ["mbank"],
    domains: ["mbank.pl"],
    wholeWord: true,
    countryDomains: true,
  },
  // Santander Bank Polska until April 2026. "Erste" is German for "first".
  {
    name: "Erste",
    tokens: ["erste"],
    domains: ["erste.pl"],
    commonWord: true,
    countryDomains: true,
  },
  { name: "Alior Bank", tokens: ["aliorbank"], domains: ["aliorbank.pl"] },
  { name: "Poczta Polska", tokens: ["pocztapolska"], domains: ["poczta-polska.pl"] },
  { name: "Pocztex", tokens: ["pocztex"], domains: ["pocztex.pl"] },
  // Whole word because "mainpost" and similar names contain it.
  {
    name: "InPost",
    tokens: ["inpost"],
    domains: ["inpost.pl", "inpost.eu"],
    wholeWord: true,
    countryDomains: true,
  },
  {
    name: "Allegro",
    tokens: ["allegro"],
    domains: ["allegro.pl"],
    commonWord: true,
    countryDomains: true,
  },
  { name: "Allegro Lokalnie", tokens: ["allegrolokalnie"], domains: ["allegrolokalnie.pl"] },
  {
    name: "Vinted",
    tokens: ["vinted"],
    domains: ["vinted.com", "vinted.pl"],
    wholeWord: true,
    countryDomains: true,
  },
];
