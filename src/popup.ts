import { analyze, type Assessment, type Severity } from "./analyzer";
import "./style.css";

const VERDICTS: Record<Assessment["status"], { title: string; advice: string }> = {
  unsupported: {
    title: "Cannot inspect this address",
    advice: "Enter a website address, such as example.com/page.",
  },
  "no-obvious-signals": {
    title: "No obvious URL warning signs",
    advice:
      "This does not prove the site is safe. Check that the domain above is the one you expect.",
  },
  caution: {
    title: "Check this link carefully",
    advice: "Verify the sender and the domain above before entering passwords or payment details.",
  },
  suspicious: {
    title: "Strong warning signs",
    advice:
      "Do not enter passwords or payment details. Open the official site yourself instead of using this link.",
  },
};
const SEVERITY_LABELS: Record<Severity, string> = {
  warning: "Warning",
  notice: "Notice",
  info: "Info",
};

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
  const verdict = VERDICTS[assessment.status];
  result.dataset.status = assessment.status;
  status.textContent = verdict.title;
  advice.textContent = verdict.advice;

  const target = assessment.destination;
  destination.hidden = !target;
  host.replaceChildren(
    ...(target ? [textElement("span", target.prefix), textElement("strong", target.domain)] : []),
  );
  unicode.hidden = !target?.unicode;
  unicode.textContent = target?.unicode ? `Displayed as ${target.unicode}` : "";

  signals.replaceChildren(
    ...assessment.signals.map((signal) => {
      const item = document.createElement("li");
      item.dataset.severity = signal.severity;
      item.append(
        textElement("span", SEVERITY_LABELS[signal.severity], "badge"),
        textElement("span", signal.explanation),
      );
      return item;
    }),
  );
}

/** An old verdict must never sit next to a new address. */
function reset() {
  delete result.dataset.status;
  status.textContent = "Ready to check";
  destination.hidden = true;
  signals.replaceChildren();
  advice.textContent = "";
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
