import type { Brand } from "./types";

export const UKRAINE: Brand[] = [
  { name: "Приват24", tokens: ["privat24", "pryvat24"], domains: ["privat24.ua", "privatbank.ua"] },
  // Common word because "Privatbank" simply means "private bank" in German.
  {
    name: "ПриватБанк",
    tokens: ["privatbank", "pryvatbank"],
    domains: ["privatbank.ua", "privat24.ua"],
    commonWord: true,
  },
  { name: "monobank", tokens: ["monobank"], domains: ["monobank.ua"] },
  { name: "Ощадбанк", tokens: ["oschadbank"], domains: ["oschadbank.ua"] },
  { name: "ПУМБ", tokens: ["pumb"], domains: ["pumb.ua"], wholeWord: true },
  {
    name: "Нова пошта",
    tokens: ["novaposhta", "novapost"],
    domains: ["novaposhta.ua", "novaposhtaglobal.ua", "novapost.com"],
    countryDomains: true,
  },
  { name: "Укрпошта", tokens: ["ukrposhta"], domains: ["ukrposhta.ua"] },
  // Common word because "rozetka" also means a power socket.
  {
    name: "Rozetka",
    tokens: ["rozetka"],
    domains: ["rozetka.ua", "rozetka.com.ua"],
    commonWord: true,
  },
  // Also covers Romania and Poland. Listed one by one because "olx.com.ua" is a known fake.
  {
    name: "OLX",
    tokens: ["olx"],
    domains: ["olx.ua", "olx.pl", "olx.ro", "olx.bg", "olx.pt", "olx.kz", "olx.uz", "olx.com"],
    wholeWord: true,
  },
  { name: "Дія", tokens: ["diia"], domains: ["diia.gov.ua"], wholeWord: true },
  { name: "Київстар", tokens: ["kyivstar"], domains: ["kyivstar.ua", "kyivstar.net"] },
];
