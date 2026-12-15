import { analyze } from "./analyzer";
import "./style.css";

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing popup element: ${selector}`);
  return element;
}

const input = requiredElement<HTMLInputElement>("#url");
const status = requiredElement<HTMLElement>("#status");
const signals = requiredElement<HTMLElement>("#signals");
const advice = requiredElement<HTMLElement>("#advice");

function inspect() {
  const result = analyze(input.value);
  status.textContent =
    result.status === "unsupported"
      ? "Cannot inspect this address"
      : result.status === "caution"
        ? "Check this link carefully"
        : "No obvious URL warning signs";
  signals.replaceChildren();
  for (const signal of result.signals) {
    const li = document.createElement("li");
    li.textContent = signal.explanation;
    signals.append(li);
  }
  advice.textContent =
    result.status === "unsupported"
      ? "Enter a complete HTTP or HTTPS address."
      : "Verify the sender and destination independently before entering passwords or payment details.";
}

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
