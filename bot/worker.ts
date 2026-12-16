import type { Message } from "./links";
import { replyTo } from "./reply";

type Env = { WEBHOOK_SECRET?: string };

/**
 * Telegram accepts a Bot API call as the response to a webhook, so the running bot needs neither
 * its token nor any outgoing request. Nothing is logged or stored.
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") return new Response("ScamShield bot", { status: 200 });
    const secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
    if (!env.WEBHOOK_SECRET || secret !== env.WEBHOOK_SECRET)
      return new Response("Forbidden", { status: 403 });
    try {
      const update = (await request.json()) as { message?: Message };
      const reply = replyTo(update.message);
      if (reply) return Response.json(reply);
    } catch {
      // Telegram redelivers failed updates, and a broken one would fail again.
    }
    return new Response(null, { status: 200 });
  },
};
