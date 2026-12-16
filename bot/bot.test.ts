import { describe, it, expect } from "vitest";
import { extractLinks, type Message } from "./links";
import { BOT_MESSAGES } from "./messages";
import { replyTo } from "./reply";
import worker from "./worker";

const message = (fields: Partial<Message>): Message => ({
  message_id: 7,
  chat: { id: 42, type: "private" },
  from: { language_code: "en" },
  ...fields,
});
const replyText = (fields: Partial<Message>) => replyTo(message(fields))?.text ?? "";

describe("extractLinks", () => {
  it("reads addresses after emoji, where offsets are easy to get wrong", () => {
    const text = "📦🇷🇴 colet: olx.ro-plata.example/x ok";
    const offset = text.indexOf("olx");
    expect(
      extractLinks(message({ text, entities: [{ type: "url", offset, length: 22 }] })),
    ).toEqual([{ url: "olx.ro-plata.example/x" }]);
  });
  it("reads captions, buttons and hidden links once", () =>
    expect(
      extractLinks(
        message({
          caption: "Click here",
          caption_entities: [
            { type: "text_link", offset: 6, length: 4, url: "https://a.com/" },
            { type: "bold", offset: 0, length: 5 },
          ],
          reply_markup: {
            inline_keyboard: [[{ text: "Go", url: "https://a.com/" }, { text: "No link" }]],
          },
        }),
      ),
    ).toEqual([{ url: "https://a.com/" }]));
  it("notices when the visible address is not the real one", () =>
    expect(
      extractLinks(
        message({
          text: "www.olx.ro",
          entities: [{ type: "text_link", offset: 0, length: 10, url: "https://evil.com/" }],
        }),
      ),
    ).toEqual([{ url: "https://evil.com/", disguisedAs: "olx.ro" }]));
  it("finds addresses Telegram did not mark, but not emails or prose", () => {
    expect(extractLinks(message({ text: "vezi (fancourier.lol/x)." }))).toEqual([
      { url: "fancourier.lol/x" },
    ]);
    expect(extractLinks(message({ text: "Hi. Write to me@example.com, e.g. now" }))).toEqual([]);
  });
});

describe("replyTo", () => {
  it("warns in the user's language and keeps the address untappable", () => {
    const reply = replyTo(
      message({ text: "https://olx.ro-plata.com/1", from: { language_code: "ro" } }),
    );
    expect(reply).toMatchObject({
      method: "sendMessage",
      chat_id: 42,
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
    });
    expect(reply?.text).toContain("🔴 <b>Semne puternice de pericol</b>");
    expect(reply?.text.replace(/<code>.*?<\/code>/g, "")).not.toContain("ro-plata.com");
  });
  it("treats a disguised link as suspicious even when its address looks clean", () =>
    expect(
      replyText({
        text: "olx.ro",
        entities: [{ type: "text_link", offset: 0, length: 6, url: "https://clean.com" }],
      }),
    ).toMatch(/^🔴[\s\S]*<code>olx\.ro<\/code>/));
  it("puts the worst link first and counts the rest", () => {
    const text = replyText({ text: "a.com b.com c.com d.com paypa1.com" });
    expect(text).toMatch(/^🔴/);
    expect(text).toContain(BOT_MESSAGES.en.more(2));
  });
  it("answers commands and messages without links", () => {
    expect(replyText({ text: "/start" })).toBe(BOT_MESSAGES.en.start);
    expect(replyText({ text: "/help@some_bot" })).toBe(BOT_MESSAGES.en.start);
    expect(replyText({ text: "/privacy" })).toBe(BOT_MESSAGES.en.privacy);
    expect(replyText({})).toBe(BOT_MESSAGES.en.noLink);
  });
  it("escapes markup and stays within Telegram's message limit", () => {
    const long = `https://${"a.".repeat(100)}com@x.com/?next=https://<b>${"z".repeat(3000)}`;
    const text = replyText({ text: `${long} https://paypal.com&x.com https://paypa1.com` });
    expect(text.length).toBeLessThan(4096);
    expect(text.replace(/<\/?(?:b|code)>/g, "")).not.toMatch(/[<>]/);
  });
  it("stays silent in groups", () =>
    expect(
      replyTo(message({ chat: { id: 1, type: "group" }, text: "paypa1.com" })),
    ).toBeUndefined());
});

describe("worker", () => {
  const send = (
    body: string,
    secret = "s",
    env: { WEBHOOK_SECRET?: string } = { WEBHOOK_SECRET: "s" },
  ) =>
    worker.fetch(
      new Request("https://bot.example/", {
        method: "POST",
        body,
        headers: { "X-Telegram-Bot-Api-Secret-Token": secret },
      }),
      env,
    );
  it("rejects requests that are not from Telegram", async () => {
    expect((await send("{}", "wrong")).status).toBe(403);
    expect((await send("{}", "", {})).status).toBe(403);
  });
  it("answers in the webhook response", async () => {
    const response = await send(JSON.stringify({ message: message({ text: "paypa1.com" }) }));
    expect(await response.json()).toMatchObject({ method: "sendMessage" });
  });
  it.each(["not json", "null", "{}", '{"message":{}}'])("survives %s", async (body) => {
    const response = await send(body);
    expect([response.status, await response.text()]).toEqual([200, ""]);
  });
  it("shows nothing sensitive to a browser", async () =>
    expect((await worker.fetch(new Request("https://bot.example/"), {})).status).toBe(200));
});
