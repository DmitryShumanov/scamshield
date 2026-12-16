# ScamShield bot

A Telegram bot that explains where a link really leads. It runs on Cloudflare Workers and reuses the rules in `src/`.

It looks only at the address: it never opens links, and it stores and logs nothing. Messages do pass through Telegram and Cloudflare, which `/privacy` tells the user. The bot answers in private chats only.

## How it works

Telegram sends each message to the Worker, and the Worker returns the answer in the same HTTP response. The running bot therefore needs no bot token and makes no outgoing requests. A secret header proves that a request comes from Telegram.

## Deploy

Everything can be done from a phone. Never paste these tokens anywhere except the GitHub secret fields.

1. In Telegram, open [@BotFather](https://t.me/BotFather), send `/newbot` and copy the token.
2. In the Cloudflare dashboard, open Workers once so that your `workers.dev` subdomain exists. Copy the account ID and create an API token from the "Edit Cloudflare Workers" template.
3. In this repository, open Settings, then Secrets and variables, then Actions, and add `TELEGRAM_BOT_TOKEN`, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. Open Actions, choose "Deploy bot" and run it on `main`.

Run the workflow again to publish changes. Each run also replaces the webhook secret.

## Develop

`npm run bot:dev` starts the Worker locally. Put `WEBHOOK_SECRET=test` in `bot/.dev.vars`, then:

```sh
curl localhost:8787 -H 'X-Telegram-Bot-Api-Secret-Token: test' \
  -d '{"message":{"message_id":1,"chat":{"id":1,"type":"private"},"text":"paypa1.com"}}'
```

The free plan allows 10 ms of CPU time per message. An ordinary link takes under 1 ms.
