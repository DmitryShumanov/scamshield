import { analyze } from "./analyzer";
import { explain, LOCALES, pickLocale } from "./i18n";
import "./style.css";

const locale = pickLocale([chrome.i18n.getUILanguage(), ...navigator.languages]);
const messages = LOCALES[locale];

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing popup element: ${selector}`);
  return element;
}

const input = requiredElement<HTMLInputElement>("#url");
const result = requiredElement<HTMLElement>("#result");
const status = requiredElement<HTMLElement>("#status");
const destination = requiredElement<HTMLElement>("#destination");
const host = requiredElement<HTMLElement>("#host");
const unicode = requiredElement<HTMLElement>("#unicode");
const signals = requiredElement<HTMLElement>("#signals");
const advice = requiredElement<HTMLElement>("#advice");

function textElement(tag: string, text: string, className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function inspect() {
  const assessment = analyze(input.value);
  const verdict = messages.verdicts[assessment.status];
  result.dataset.status = assessment.status;
  status.textContent = verdict.title;
  advice.textContent = verdict.advice;

  const target = assessment.destination;
  destination.hidden = !target;
  host.replaceChildren(
    ...(target ? [textElement("span", target.prefix), textElement("strong", target.domain)] : []),
  );
  unicode.hidden = !target?.unicode;
  unicode.textContent = target?.unicode ? messages.ui.displayedAs(target.unicode) : "";

  signals.replaceChildren(
    ...assessment.signals.map((signal) => {
      const item = document.createElement("li");
      item.dataset.severity = signal.severity;
      item.append(
        textElement("span", messages.severity[signal.severity], "badge"),
        textElement("span", explain(signal, messages)),
      );
      return item;
    }),
  );
}

/** An old verdict must never sit next to a new address. */
function reset() {
  delete result.dataset.status;
  status.textContent = messages.ui.ready;
  destination.hidden = true;
  signals.replaceChildren();
  advice.textContent = "";
}

document.documentElement.lang = locale;
for (const element of document.querySelectorAll<HTMLElement>("[data-text]")) {
  const key = element.dataset.text as Exclude<keyof typeof messages.ui, "displayedAs">;
  element.textContent = messages.ui[key];
}
input.addEventListener("input", reset);
requiredElement<HTMLFormElement>("form").addEventListener("submit", (event) => {
  event.preventDefault();
  inspect();
});
chrome.tabs
  .query({ active: true, currentWindow: true })
  .then(([tab]) => {
    if (!input.value && tab?.url && /^https?:\/\//i.test(tab.url)) {
      input.value = tab.url;
      inspect();
    }
  })
  .catch(() => {});
