import { describe, expect, it } from "vitest";
import { validateRequirement, guardPolicy } from "../src/guard.js";
import { RESOURCES, BASE_USDC, BIQ_PAY_TO } from "../src/resources.js";

const good = {
  scheme: "exact", network: "eip155:8453", asset: BASE_USDC,
  amount: "10000", payTo: BIQ_PAY_TO,
};
describe("payment guard", () => {
  it("accepts the catalog deal for brief ($0.01)", () => {
    expect(() => validateRequirement(RESOURCES.brief, good)).not.toThrow();
  });
  it("rejects an amount above catalog price", () => {
    expect(() => validateRequirement(RESOURCES.brief, { ...good, amount: "10001" })).toThrow(/exceeds catalog/);
  });
  it("rejects wrong payTo, network, asset, scheme", () => {
    expect(() => validateRequirement(RESOURCES.brief, { ...good, payTo: "0x0000000000000000000000000000000000000001" })).toThrow();
    expect(() => validateRequirement(RESOURCES.brief, { ...good, network: "eip155:1" })).toThrow();
    expect(() => validateRequirement(RESOURCES.brief, { ...good, asset: "0x0000000000000000000000000000000000000001" })).toThrow();
    expect(() => validateRequirement(RESOURCES.brief, { ...good, scheme: "upto" })).toThrow();
  });
  it("policy filters to payable requirements only", () => {
    const kept = guardPolicy(RESOURCES.brief)(2, [good, { ...good, amount: "999999" }]);
    expect(kept).toHaveLength(1);
  });
});
