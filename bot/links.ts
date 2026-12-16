import { parse } from "tldts";

/** The parts of a Telegram message this bot reads. */
export type Entity = { type: string; offset: number; length: number; url?: string };
export type Message = {
  message_id: number;
  chat: { id: number; type: string };
  from?: { language_code?: string };
  text?: string;
  caption?: string;
  entities?: Entity[];
  caption_entities?: Entity[];
  reply_markup?: { inline_keyboard?: { text: string; url?: string }[][] };
};
export type Link = {
  url: string;
  /** Visible text naming a different site than the one the link opens. */
  disguisedAs?: string;
};

const hostOf = (address: string) => {
  const found = parse(address.trim());
  return found.isIcann ? found.domain : null;
};

function labelled(url: string, label: string): Link {
  const shown = /\s/.test(label.trim()) ? null : hostOf(label);
  return shown && shown !== hostOf(url) ? { url, disguisedAs: shown } : { url };
}

/** Collects links from text, hidden hyperlinks and buttons, without duplicates. */
export function extractLinks(message: Message): Link[] {
  const text = message.text ?? message.caption ?? "";
  const found: Link[] = [];
  for (const entity of message.entities ?? message.caption_entities ?? []) {
    // Telegram counts offsets in UTF-16 units, exactly like JavaScript strings.
    const label = text.slice(entity.offset, entity.offset + entity.length);
    if (entity.type === "url") found.push({ url: label });
    if (entity.type === "text_link" && entity.url) found.push(labelled(entity.url, label));
  }
  for (const button of message.reply_markup?.inline_keyboard?.flat() ?? [])
    if (button.url) found.push(labelled(button.url, button.text));

  // Telegram does not mark addresses under every domain ending.
  if (!found.length)
    for (const word of text.split(/\s+/)) {
      const address = word.replace(/^[("'«„“<]+|[)"'»”>.,;:!?]+$/g, "");
      if (/^https?:\/\//i.test(address) || (!address.includes("@") && hostOf(address)))
        found.push({ url: address });
    }
  return [...new Map(found.map((link) => [link.url, link])).values()];
}
