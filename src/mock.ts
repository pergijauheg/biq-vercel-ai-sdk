/** Fixture payloads shaped like the real API, for demo/tests without a key.
 *  Clearly labelled mock data — never presented as live market data. */
export const MOCK_RESPONSES: Record<string, unknown> = {
  brief: {
    source: "Blockchain IQ (MOCK)",
    disclaimer: "Mock fixture for local demo. Market data and analysis, not investment advice.",
    data: {
      asOf: "2026-12-20T00:00:00Z",
      coins: [
        { symbol: "BTC", price: 88000, change24h: 0.8, change7d: -2.1, change30d: -6.4, rank: 1 },
        { symbol: "ETH", price: 3100, change24h: 1.4, change7d: -0.9, change30d: -4.2, rank: 2 },
        { symbol: "SOL", price: 140, change24h: -1.2, change7d: -5.0, change30d: -11.0, rank: 6 },
        { symbol: "XRP", price: 1.9, change24h: 0.3, change7d: -3.3, change30d: -8.1, rank: 4 },
      ],
      events: [{ date: "2026-12-21", time: "08:30", title: "Example macro release (mock)", importance: 2 }],
      flags: ["1 high-importance event in the next 48h (mock)"],
    },
  },
  stablecoins: {
    source: "Blockchain IQ (MOCK)",
    data: { usdc: { supply: 78_000_000_000, change7dPct: 0.4 }, eurc: { supply: 320_000_000, change7dPct: 1.1 } },
  },
  "event-risk": {
    source: "Blockchain IQ (MOCK)",
    data: { events: [{ title: "Example macro release (mock)", riskScore: 62, windowHours: 48 }] },
  },
  macro: {
    source: "Blockchain IQ (MOCK)",
    data: { indicators: [{ name: "Fed funds target upper bound", value: 4.5, unit: "%" }] },
  },
  catalog: { source: "Blockchain IQ (MOCK)", data: [{ id: "brief", path: "/api/x402/v1/brief", price: "$0.01" }] },
  sample: { source: "Blockchain IQ (MOCK)", data: { chain: "btc", transactions: { value: 742708, unit: "count" } } },
};
