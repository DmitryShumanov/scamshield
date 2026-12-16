import { analyze, type Assessment } from "../src/analyzer";
import { explain, LOCALES, pickLocale, type Locale } from "../src/i18n";
import { extractLinks, type Link, type Message } from "./links";
import { BOT_MESSAGES } from "./messages";

const MAX_LINKS = 3;
/** Keeps a message full of links within the 10 ms of CPU time on the free plan. */
const MAX_CHECKED = 10;
// No green light: a clean address does not prove that a site is safe.
const MARKS: Record<Assessment["status"], string> = {
  suspicious: "🔴",
  caution: "🟡",
  "no-obvious-signals": "⚪",
  unsupported: "⚪",
};
const ORDER: Assessment["status"][] = [
  "suspicious",
  "caution",
  "no-obvious-signals",
  "unsupported",
];

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Monospace also stops Telegram from turning the address into a tappable link. */
const code = (text: string) =>
  `<code>${escape(text.length > 100 ? `${text.slice(0, 100)}…` : text)}</code>`;

function check(link: Link): { link: Link; assessment: Assessment } {
  const assessment = analyze(link.url);
  return {
    link,
    assessment: link.disguisedAs ? { ...assessment, status: "suspicious" } : assessment,
  };
}

function describe({ link, assessment }: ReturnType<typeof check>, locale: Locale): string {
  const messages = LOCALES[locale];
  const verdict = messages.verdicts[assessment.status];
  const target = assessment.destination;
  const lines = [`${MARKS[assessment.status]} <b>${escape(verdict.title)}</b>`];
  if (target) {
    const unicode = target.unicode ? ` (${code(target.unicode)})` : "";
    lines.push(`${BOT_MESSAGES[locale].site}: ${code(target.domain)}${unicode}`);
  }
  const reasons = assessment.signals.map((signal) =>
    explain(
      {
        ...signal,
        brand: escape(signal.brand ?? ""),
        domain: code(signal.domain ?? ""),
      },
      messages,
    ),
  );
  if (link.disguisedAs) reasons.unshift(BOT_MESSAGES[locale].disguised(code(link.disguisedAs)));
  if (reasons.length) lines.push("", ...reasons.map((reason) => `• ${reason}`));
  lines.push("", escape(verdict.advice));
  return lines.join("\n");
}

function answer(message: Message, locale: Locale): string {
  const messages = BOT_MESSAGES[locale];
  const command = /^\/(\w+)/.exec(message.text ?? "")?.[1];
  if (command === "start" || command === "help") return messages.start;
  if (command === "privacy") return messages.privacy;

  const links = extractLinks(message);
  if (!links.length) return messages.noLink;
  const results = links
    .slice(0, MAX_CHECKED)
    .map(check)
    .sort((a, b) => ORDER.indexOf(a.assessment.status) - ORDER.indexOf(b.assessment.status));
  const parts = results.slice(0, MAX_LINKS).map((result) => describe(result, locale));
  if (links.length > MAX_LINKS) parts.push(messages.more(links.length - MAX_LINKS));
  return parts.join("\n\n———\n\n");
}

/** Builds the Bot API call that answers a message, or nothing outside private chats. */
export function replyTo(message: Message | undefined) {
  if (message?.chat?.type !== "private") return undefined;
  const locale = pickLocale([message.from?.language_code ?? ""]);
  return {
    method: "sendMessage",
    chat_id: message.chat.id,
    text: answer(message, locale),
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    reply_parameters: { message_id: message.message_id, allow_sending_without_reply: true },
  };
}
