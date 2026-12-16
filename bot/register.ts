/** Points Telegram at the deployed bot. Run by the "Deploy bot" workflow. */
import { BOT_MESSAGES } from "./messages";

const { TELEGRAM_BOT_TOKEN, WEBHOOK_SECRET, WEBHOOK_URL } = process.env;
if (!TELEGRAM_BOT_TOKEN || !WEBHOOK_SECRET || !WEBHOOK_URL)
  throw new Error("Set TELEGRAM_BOT_TOKEN, WEBHOOK_SECRET and WEBHOOK_URL");

async function call(method: string, body: object) {
  const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {
    // The original error could include the address, and with it the token.
    throw new Error(`${method}: Telegram is unreachable`);
  });
  const result = (await response.json()) as { ok: boolean; description?: string };
  if (!result.ok) throw new Error(`${method}: ${result.description}`);
  console.log(`${method}: ok`);
}

for (const [locale, { commands }] of Object.entries(BOT_MESSAGES)) {
  await call("setMyCommands", {
    commands: Object.entries(commands).map(([command, description]) => ({ command, description })),
    // English doubles as the default for every other language.
    ...(locale === "en" ? {} : { language_code: locale }),
  });
}
await call("setWebhook", {
  url: WEBHOOK_URL,
  secret_token: WEBHOOK_SECRET,
  allowed_updates: ["message"],
});
