import type { Brand } from "./types";

export const ROMANIA: Brand[] = [
  {
    name: "Banca Transilvania",
    tokens: ["bancatransilvania"],
    domains: ["bancatransilvania.ro", "btrl.ro"],
  },
  { name: "BCR", tokens: ["bcr"], domains: ["bcr.ro"], commonWord: true },
  { name: "BRD", tokens: ["brd"], domains: ["brd.ro"], commonWord: true },
  // Also covers Poland and other ING countries.
  {
    name: "ING",
    tokens: ["ing"],
    domains: ["ing.com", "ing.ro", "ing.pl"],
    commonWord: true,
    countryDomains: true,
  },
  // Common word because hundreds of unrelated local cooperatives use the name.
  {
    name: "Raiffeisen",
    tokens: ["raiffeisen"],
    domains: ["raiffeisen.ro"],
    commonWord: true,
    countryDomains: true,
  },
  { name: "Poșta Română", tokens: ["postaromana"], domains: ["posta-romana.ro"] },
  { name: "FAN Courier", tokens: ["fancourier"], domains: ["fancourier.ro"] },
  {
    name: "Sameday",
    tokens: ["sameday"],
    domains: ["sameday.ro"],
    commonWord: true,
    countryDomains: true,
  },
  { name: "Cargus", tokens: ["cargus"], domains: ["cargus.ro"], wholeWord: true },
  {
    name: "DPD",
    tokens: ["dpd"],
    domains: ["dpd.com", "dpd.ro"],
    wholeWord: true,
    countryDomains: true,
  },
  {
    name: "eMAG",
    tokens: ["emag"],
    domains: ["emag.ro"],
    commonWord: true,
    countryDomains: true,
  },
  { name: "ANAF", tokens: ["anaf"], domains: ["anaf.ro"], wholeWord: true },
  { name: "Ghișeul.ro", tokens: ["ghiseul"], domains: ["ghiseul.ro"], wholeWord: true },
];
