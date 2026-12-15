import { analyze } from "./analyzer";
import "./style.css";
const input = document.querySelector<HTMLInputElement>("#url")!;
const status = document.querySelector<HTMLElement>("#status")!;
const signals = document.querySelector<HTMLElement>("#signals")!;
const advice = document.querySelector<HTMLElement>("#advice")!;
function inspect() {
  const result = analyze(input.value);
  status.textContent = result.status === "unsupported" ? "Cannot inspect this address" : result.status === "caution" ? "Check this link carefully" : "No obvious URL warning signs";
  signals.replaceChildren();
  for (const signal of result.signals) { const li = document.createElement("li"); li.textContent = signal.explanation; signals.append(li); }
  advice.textContent = result.status === "unsupported" ? "Enter a complete HTTP or HTTPS address." : "Verify the sender and destination independently before entering passwords or payment details.";
}
document.querySelector("form")!.addEventListener("submit", event => {event.preventDefault(); inspect();});
chrome.tabs.query({active:true,currentWindow:true}).then(([tab]) => {if (!input.value && tab?.url && /^https?:\/\//i.test(tab.url)) {input.value=tab.url; inspect();}}).catch(()=>{});
