import type { Messages } from "./en";

export const pl: Messages = {
  ui: {
    tagline: "Sprawdź link bez otwierania go.",
    inputLabel: "Adres strony",
    button: "Sprawdź link",
    ready: "Gotowe do sprawdzenia",
    destination: "Strona w tym adresie to",
    displayedAs: (name) => `Wyświetlane jako ${name}`,
    disclaimer: "Tylko lokalne sprawdzanie. Żaden wynik nie gwarantuje bezpieczeństwa.",
  },
  severity: { warning: "Ostrzeżenie", notice: "Uwaga", info: "Info" },
  verdicts: {
    unsupported: {
      title: "Nie można sprawdzić tego adresu",
      advice: "Wpisz adres strony, na przykład example.com/strona.",
    },
    "no-obvious-signals": {
      title: "Brak oczywistych sygnałów ostrzegawczych w adresie",
      advice:
        "To nie dowodzi, że strona jest bezpieczna. Upewnij się, że domena powyżej jest tą, której oczekujesz.",
    },
    caution: {
      title: "Sprawdź ten link uważnie",
      advice: "Zanim podasz hasło lub dane płatnicze, sprawdź nadawcę i domenę powyżej.",
    },
    suspicious: {
      title: "Poważne sygnały ostrzegawcze",
      advice:
        "Nie podawaj haseł ani danych płatniczych. Otwórz oficjalną stronę samodzielnie, a nie przez ten link.",
    },
  },
  signals: {
    http: () => "Ten link używa protokołu HTTP, który nie szyfruje połączenia.",
    userinfo: ({ domain }) =>
      `Tekst przed znakiem @ to dane logowania, a nie strona. Link naprawdę prowadzi do ${domain}.`,
    "brand-embedded": ({ brand, domain }) =>
      `Na początku adresu widać domenę ${brand}, ale prawdziwa domena to ${domain}.`,
    "brand-lookalike": ({ brand, domain }) =>
      `Adres zapisano tak, by przypominał ${brand}. Prawdziwa domena to ${domain}.`,
    "brand-lure": ({ brand, domain }) =>
      `Adres łączy nazwę podobną do ${brand} ze słowami lub końcówkami, które mają wyglądać oficjalnie. Prawdziwa domena to ${domain} i nie ma jej na naszej liście domen ${brand}.`,
    "brand-typo": ({ brand }) =>
      `Domena różni się od ${brand} jednym znakiem. To może być przypadek, więc sprawdź pisownię.`,
    "brand-mention": ({ brand }) =>
      `Domena zawiera nazwę ${brand}, ale nie ma jej na naszej liście domen ${brand}. Robią tak też strony fanów i partnerów.`,
    "brand-subdomain": ({ brand, domain }) =>
      `Adres zawiera nazwę ${brand}, ale stronę prowadzi właściciel domeny ${domain}.`,
    "mixed-scripts": () =>
      "Domena miesza litery z różnych alfabetów, które mogą wyglądać identycznie.",
    idn: () => "Domena zawiera znaki narodowe. W wielu językach to normalne, ale sprawdź pisownię.",
    ip: () => "W adresie jest numer IP zamiast nazwy domeny.",
    "lure-words": () =>
      "Nazwa domeny składa się ze słów takich jak „secure” i „login” i nie mówi, do kogo należy.",
    shortener: () => "To skrócony link, więc strona docelowa jest ukryta i nie została sprawdzona.",
    long: () =>
      "Ten adres jest nietypowo długi i trudno go sprawdzić. Zwykłe linki śledzące też bywają długie.",
    redirect: ({ domain }) =>
      `Ten link może przekierować Cię na inną stronę: ${domain}. Nie została ona sprawdzona.`,
    "redirect-suspicious": ({ domain }) =>
      `Ten link może przekierować Cię na ${domain}, a ten adres sam ma poważne sygnały ostrzegawcze.`,
    "redirect-hidden": () =>
      "To link śledzący kliknięcia. Strona docelowa jest ukryta i nie została sprawdzona.",
    "redirect-possible": () => "Ten link może przekierować Cię gdzie indziej.",
  },
};
