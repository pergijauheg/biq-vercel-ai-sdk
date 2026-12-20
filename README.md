# biq-vercel-ai-sdk

Vercel AI SDK tools for the [Blockchain IQ x402 API](https://www.blockchainiq.co/api/x402/v1):
your agent buys crypto market data per call, paid in USDC on Base over the
open [x402](https://www.x402.org) protocol. No account, no API key — the
wallet is the credential.

Built for the **Blockchain IQ Happy Holidays Build Contest** — Slot: Vercel AI SDK.

## What it does

| Tool | Resource | Cost |
|---|---|---:|
| `getMarketBrief` | `GET /api/x402/v1/brief` — BTC/ETH/SOL/XRP, 24h/7d/30d moves, events next 48h, risk flags | **$0.01** |
| `getStablecoinSnapshot` | `GET /api/x402/v1/stablecoins` — Circle USDC/EURC snapshot | $0.02 |
| `getEventRisk` | `GET /api/x402/v1/event-risk` — events scored for market impact | $0.05 |
| `getMacroIndicators` | `GET /api/x402/v1/macro` — US macro indicators | $0.05 |
| `listBiqCatalog` | `GET /api/x402/v1` — resources and prices | free |

Each paid tool makes exactly one paid call and returns `spentUsd` plus the
settlement `transactionHash` when the server reports one, so an agent loop
can budget its own data spend. `getMarketBrief` can return a Markdown digest
(table + events + risk flags) instead of raw JSON.

## Payment guard (read this before paying)

Before any signature is created, every payment requirement is validated
(`src/guard.ts`, wired as an x402 payment policy and re-checked in
`onBeforePaymentCreation`):

1. Scheme is `exact`, network is Base mainnet (`eip155:8453`).
2. Asset is Base USDC (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`).
3. `payTo` is Blockchain IQ (`0x617dA9383fbA67e86137BC4924b8b7E400fB7C9e`).
4. Amount is a positive integer **at or below the resource's catalog price**.

Anything else is refused before signing, so a compromised or misconfigured
endpoint cannot drain the wallet. The guard is unit-tested (`npm test`).

## Quick start (no key, no payment)

```bash
npm install
npm test        # guard + mock tool tests
npm run demo    # mock market-brief digest, spends $0
```

Mock mode (`BIQ_MOCK=1`) returns clearly-labelled fixture data shaped like
the real API, so the full tool-calling loop runs without a wallet or an LLM
key. The free catalog tool hits the live API without payment.

## Research agent example

```bash
BIQ_MOCK=1 OPENAI_API_KEY=sk-... npm run agent -- "Short market risk note for today"
```

The agent (`examples/agent.ts`) uses `generateText` with these tools, a
$0.10 spend budget in its system prompt, and a step limit. Swap the model
provider freely — the tools are plain Vercel AI SDK tools.

## One real paid call ($0.01)

You need a wallet holding at least $0.01 USDC on Base (a little ETH on Base
for gas if your setup requires it). Use a throwaway wallet, never a main one.

```bash
BIQ_PRIVATE_KEY=0x... npm run paid-call
```

This buys the market brief once and prints the digest, the amount paid, and
the settlement transaction hash. The private key is read from the
environment only; it is never stored, logged, or committed. `.env` files are
git-ignored.

## Use in your own agent

```ts
import { generateText, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";
import { createBiqTools } from "biq-vercel-ai-sdk";

const { text } = await generateText({
  model: openai("gpt-4o-mini"),
  prompt: "What is the market risk picture today?",
  tools: createBiqTools(), // reads BIQ_PRIVATE_KEY / BIQ_MOCK from env
  stopWhen: stepCountIs(6),
});
```

Or use the client directly: `new BiqClient({ privateKey }).call("brief")`.

## Notes

- Prices are from the free catalog (checked 2026-12-20) and can change;
  `listBiqCatalog` always shows current prices. The guard refuses amounts
  above the prices compiled into `src/resources.ts`.
- Paid calls spend real USDC. Start with the $0.01 brief.
- Market data and analysis, not investment advice.

## License

MIT
