import { tool } from "ai";
import { z } from "zod";
import { BiqClient, clientFromEnv } from "./client.js";
import { formatBrief } from "./format.js";

/**
 * Vercel AI SDK tools backed by the Blockchain IQ x402 API.
 * Each paid tool makes exactly one paid call (USDC on Base) and reports
 * what it spent, so an agent loop can budget. Free tools never pay.
 */
export function createBiqTools(client: BiqClient = clientFromEnv()) {
  return {
    getMarketBrief: tool({
      description:
        "Buy the Blockchain IQ market brief ($0.01 USDC on Base via x402): BTC/ETH/SOL/XRP price with 24h/7d/30d moves, macro and crypto events in the next 48 hours, and risk flags. Use as the opening call of a market or portfolio research loop.",
      inputSchema: z.object({
        format: z.enum(["digest", "raw"]).default("digest").describe("digest = Markdown table; raw = full JSON payload"),
      }),
      execute: async ({ format }) => {
        const result = await client.call("brief");
        return {
          spentUsd: result.paid ? result.priceUsd : 0,
          transactionHash: result.transactionHash ?? null,
          brief: format === "digest" ? formatBrief(result.data) : result.data,
        };
      },
    }),
    getEventRisk: tool({
      description:
        "Buy Blockchain IQ event-risk scores ($0.05 USDC on Base via x402): upcoming macro/crypto events scored for market impact. Use before sizing a trade or writing a risk note.",
      inputSchema: z.object({}),
      execute: async () => {
        const result = await client.call("eventRisk");
        return { spentUsd: result.paid ? result.priceUsd : 0, transactionHash: result.transactionHash ?? null, data: result.data };
      },
    }),
    getStablecoinSnapshot: tool({
      description:
        "Buy the Blockchain IQ stablecoin snapshot ($0.02 USDC on Base via x402): Circle USDC/EURC supply and recent change. Use for liquidity and risk-on/risk-off context.",
      inputSchema: z.object({}),
      execute: async () => {
        const result = await client.call("stablecoins");
        return { spentUsd: result.paid ? result.priceUsd : 0, transactionHash: result.transactionHash ?? null, data: result.data };
      },
    }),
    getMacroIndicators: tool({
      description:
        "Buy Blockchain IQ US macro indicators ($0.05 USDC on Base via x402). Use when a question depends on rates or the macro backdrop.",
      inputSchema: z.object({}),
      execute: async () => {
        const result = await client.call("macro");
        return { spentUsd: result.paid ? result.priceUsd : 0, transactionHash: result.transactionHash ?? null, data: result.data };
      },
    }),
    listBiqCatalog: tool({
      description:
        "List Blockchain IQ x402 resources and prices (free, no payment). Use to check what data exists and what a call would cost before buying.",
      inputSchema: z.object({}),
      execute: async () => {
        const result = await client.call("catalog");
        return { spentUsd: 0, data: result.data };
      },
    }),
  };
}
