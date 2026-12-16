import type { Locale } from "../src/i18n";

type BotMessages = {
  start: string;
  privacy: string;
  noLink: string;
  site: string;
  disguised: (shown: string) => string;
  more: (count: number) => string;
  commands: { help: string; privacy: string };
};

export const BOT_MESSAGES: Record<Locale, BotMessages> = {
  en: {
    start:
      "Forward me a suspicious message or paste a link. I will tell you which site it really leads to and what looks wrong.\n\nI only look at the address and never open the link, so I can miss a scam. If in doubt, do not enter card details or codes.\n\nPrivacy: /privacy",
    privacy:
      "I do not store your messages or links and do not keep a list of users. Your message passes through Telegram and Cloudflare, where the bot runs. Please do not send passwords, codes or card numbers.",
    noLink:
      "I see no link here. Send the link as text: I cannot read screenshots, files or voice messages.",
    site: "Site",
    disguised: (shown) => `The text shows ${shown}, but the link opens a different site.`,
    more: (count) => `Links not shown: ${count}. Send them separately.`,
    commands: { help: "How it works", privacy: "What happens to your messages" },
  },
  ro: {
    start:
      "Redirecționează-mi un mesaj suspect sau trimite-mi un link. Îți spun la ce site duce de fapt și ce pare în neregulă.\n\nMă uit doar la adresă și nu deschid niciodată linkul, așa că pot rata o înșelătorie. Dacă ai îndoieli, nu introduce datele cardului sau coduri.\n\nConfidențialitate: /privacy",
    privacy:
      "Nu păstrez mesajele sau linkurile tale și nu țin o listă de utilizatori. Mesajul trece prin Telegram și prin Cloudflare, unde rulează botul. Te rog să nu trimiți parole, coduri sau numere de card.",
    noLink:
      "Nu văd niciun link aici. Trimite linkul ca text: nu pot citi capturi de ecran, fișiere sau mesaje vocale.",
    site: "Site",
    disguised: (shown) => `Textul arată ${shown}, dar linkul deschide alt site.`,
    more: (count) => `Linkuri neafișate: ${count}. Trimite-le separat.`,
    commands: { help: "Cum funcționează", privacy: "Ce se întâmplă cu mesajele tale" },
  },
  uk: {
    start:
      "Перешліть мені підозріле повідомлення або надішліть посилання. Я скажу, на який сайт воно веде насправді та що з ним не так.\n\nЯ дивлюся лише на адресу й ніколи не відкриваю посилання, тому можу пропустити шахрайство. Якщо сумніваєтеся, не вводьте дані картки чи коди.\n\nПриватність: /privacy",
    privacy:
      "Я не зберігаю ваші повідомлення й посилання та не веду список користувачів. Повідомлення проходить через Telegram і Cloudflare, де працює бот. Будь ласка, не надсилайте паролі, коди чи номери карток.",
    noLink:
      "Я не бачу тут посилання. Надішліть його текстом: я не вмію читати скриншоти, файли та голосові повідомлення.",
    site: "Сайт",
    disguised: (shown) => `У тексті вказано ${shown}, але посилання відкриває інший сайт.`,
    more: (count) => `Не показано посилань: ${count}. Надішліть їх окремо.`,
    commands: { help: "Як це працює", privacy: "Що відбувається з вашими повідомленнями" },
  },
  pl: {
    start:
      "Prześlij mi podejrzaną wiadomość lub wklej link. Powiem, do jakiej strony naprawdę prowadzi i co wygląda podejrzanie.\n\nPatrzę tylko na adres i nigdy nie otwieram linku, więc mogę przeoczyć oszustwo. W razie wątpliwości nie podawaj danych karty ani kodów.\n\nPrywatność: /privacy",
    privacy:
      "Nie zapisuję Twoich wiadomości ani linków i nie prowadzę listy użytkowników. Wiadomość przechodzi przez Telegram i Cloudflare, gdzie działa bot. Nie wysyłaj haseł, kodów ani numerów kart.",
    noLink:
      "Nie widzę tu linku. Wyślij go jako tekst: nie umiem czytać zrzutów ekranu, plików ani wiadomości głosowych.",
    site: "Strona",
    disguised: (shown) => `W tekście widać ${shown}, ale link otwiera inną stronę.`,
    more: (count) => `Niepokazane linki: ${count}. Wyślij je osobno.`,
    commands: { help: "Jak to działa", privacy: "Co się dzieje z Twoimi wiadomościami" },
  },
  ru: {
    start:
      "Перешлите мне подозрительное сообщение или пришлите ссылку. Я скажу, на какой сайт она ведёт на самом деле и что с ней не так.\n\nЯ смотрю только на адрес и никогда не открываю ссылку, поэтому могу пропустить обман. Если сомневаетесь, не вводите данные карты и коды.\n\nПриватность: /privacy",
    privacy:
      "Я не храню ваши сообщения и ссылки и не веду список пользователей. Сообщение проходит через Telegram и Cloudflare, где работает бот. Пожалуйста, не присылайте пароли, коды и номера карт.",
    noLink:
      "Я не вижу здесь ссылки. Пришлите её текстом: я не умею читать скриншоты, файлы и голосовые сообщения.",
    site: "Сайт",
    disguised: (shown) => `В тексте указан ${shown}, но ссылка открывает другой сайт.`,
    more: (count) => `Не показано ссылок: ${count}. Пришлите их отдельно.`,
    commands: { help: "Как это работает", privacy: "Что происходит с вашими сообщениями" },
  },
};
