import type { Messages } from "./en";

export const ro: Messages = {
  ui: {
    tagline: "Verifică un link fără să-l deschizi.",
    inputLabel: "Adresa site-ului",
    button: "Verifică linkul",
    ready: "Gata de verificare",
    destination: "Site-ul din această adresă este",
    displayedAs: (name) => `Afișat ca ${name}`,
    disclaimer: "Doar verificări locale. Niciun rezultat nu garantează siguranța.",
  },
  severity: { warning: "Avertisment", notice: "Atenție", info: "Info" },
  verdicts: {
    unsupported: {
      title: "Adresa nu poate fi verificată",
      advice: "Introdu adresa unui site, de exemplu example.com/pagina.",
    },
    "no-obvious-signals": {
      title: "Niciun semn evident de pericol în adresă",
      advice:
        "Asta nu dovedește că site-ul este sigur. Verifică dacă domeniul de mai sus este cel la care te aștepți.",
    },
    caution: {
      title: "Verifică atent acest link",
      advice:
        "Verifică expeditorul și domeniul de mai sus înainte să introduci parole sau date de plată.",
    },
    suspicious: {
      title: "Semne puternice de pericol",
      advice:
        "Nu introduce parole sau date de plată. Deschide singur site-ul oficial, fără să folosești acest link.",
    },
  },
  signals: {
    http: () => "Linkul folosește HTTP, care nu criptează conexiunea.",
    userinfo: ({ domain }) =>
      `Textul dinaintea semnului @ este un nume de utilizator, nu site-ul. Linkul duce de fapt la ${domain}.`,
    "brand-embedded": ({ brand, domain }) =>
      `Adresa începe cu un domeniu ${brand}, dar domeniul real este ${domain}.`,
    "brand-lookalike": ({ brand, domain }) =>
      `Adresa este scrisă astfel încât să semene cu ${brand}. Domeniul real este ${domain}.`,
    "brand-lure": ({ brand, domain }) =>
      `Adresa combină un nume asemănător cu ${brand} cu cuvinte sau terminații care par oficiale. Domeniul real este ${domain}, care nu se află pe lista noastră de domenii ${brand}.`,
    "brand-typo": ({ brand }) =>
      `Domeniul diferă printr-un singur caracter de ${brand}. Poate fi o coincidență, așa că verifică ortografia.`,
    "brand-mention": ({ brand }) =>
      `Domeniul conține numele ${brand}, dar nu se află pe lista noastră de domenii ${brand}. Și site-urile fanilor sau ale partenerilor fac asta.`,
    "brand-subdomain": ({ brand, domain }) =>
      `Adresa menționează ${brand}, dar site-ul aparține proprietarului domeniului ${domain}.`,
    "mixed-scripts": () =>
      "Domeniul amestecă litere din alfabete diferite, care pot arăta identic.",
    idn: () =>
      "Domeniul folosește caractere internaționale. Este normal în multe limbi, dar verifică ortografia.",
    ip: () => "Adresa folosește un număr IP în loc de un nume de domeniu.",
    "lure-words": () =>
      "Numele domeniului este format din cuvinte precum „secure” și „login” și nu spune cui îi aparține.",
    shortener: () =>
      "Acesta este un link scurtat, deci destinația finală este ascunsă și nu a fost verificată.",
    long: () =>
      "Adresa este neobișnuit de lungă și greu de verificat. Și linkurile legitime de urmărire pot fi lungi.",
    redirect: ({ domain }) =>
      `Linkul te poate trimite către alt site: ${domain}. Acel site nu a fost verificat.`,
    "redirect-suspicious": ({ domain }) =>
      `Linkul te poate trimite către ${domain}, o adresă care are ea însăși semne puternice de pericol.`,
    "redirect-hidden": () =>
      "Acesta este un link care urmărește clicurile. Destinația finală este ascunsă și nu a fost verificată.",
    "redirect-possible": () => "Linkul te poate redirecționa în altă parte.",
  },
};
