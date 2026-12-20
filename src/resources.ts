export const BIQ_BASE_URL = "https://www.blockchainiq.co";
export const BASE_NETWORK = "eip155:8453";
export const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const BIQ_PAY_TO = "0x617dA9383fbA67e86137BC4924b8b7E400fB7C9e";

export interface BiqResource {
  id: string;
  path: string;
  /** Catalog price in USD; 0 = free. */
  priceUsd: number;
  title: string;
}

/** Resources this integration exposes. Prices from the free catalog
 *  GET https://www.blockchainiq.co/api/x402/v1 (checked 2026-12-20). */
export const RESOURCES: Record<string, BiqResource> = {
  brief: { id: "brief", path: "/api/x402/v1/brief", priceUsd: 0.01, title: "Market brief" },
  stablecoins: { id: "stablecoins", path: "/api/x402/v1/stablecoins", priceUsd: 0.02, title: "Circle USDC and EURC snapshot" },
  eventRisk: { id: "event-risk", path: "/api/x402/v1/event-risk", priceUsd: 0.05, title: "Event risk" },
  macro: { id: "macro", path: "/api/x402/v1/macro", priceUsd: 0.05, title: "US macro indicators" },
  catalog: { id: "catalog", path: "/api/x402/v1", priceUsd: 0, title: "Catalog" },
  sample: { id: "sample", path: "/api/x402/v1/sample", priceUsd: 0, title: "Free sample" },
};

/** Atomic USDC (6 decimals) ceiling for a resource, from its catalog price. */
export function maxAtomicAmount(resource: BiqResource): bigint {
  return BigInt(Math.round(resource.priceUsd * 1_000_000));
}
