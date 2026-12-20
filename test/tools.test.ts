import { describe, expect, it } from "vitest";
import { BiqClient } from "../src/client.js";
import { createBiqTools } from "../src/tools.js";
import { formatBrief } from "../src/format.js";
import { MOCK_RESPONSES } from "../src/mock.js";

describe("mock mode", () => {
  it("brief tool returns a digest and spends nothing", async () => {
    const tools = createBiqTools(new BiqClient({ mock: true }));
    const out = await tools.getMarketBrief.execute!({ format: "digest" }, {} as never);
    expect(out.spentUsd).toBe(0);
    expect(String(out.brief)).toContain("BTC");
    expect(String(out.brief)).toContain("not investment advice");
  });
  it("paid call without a key fails with guidance, not a payment", async () => {
    await expect(new BiqClient({}).call("brief")).rejects.toThrow(/BIQ_PRIVATE_KEY/);
  });
  it("formatBrief falls back to JSON on unknown shapes", () => {
    expect(formatBrief({ hello: 1 })).toContain('"hello": 1');
    expect(formatBrief(MOCK_RESPONSES.brief)).toContain("| Coin |");
  });
});
