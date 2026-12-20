import { BASE_NETWORK, BASE_USDC, BIQ_PAY_TO, maxAtomicAmount, type BiqResource } from "./resources.js";

export interface PaymentRequirementLike {
  scheme: string;
  network: string;
  asset: string;
  amount: string;
  payTo: string;
}

/**
 * Payment guard: runs before any signature is created. A requirement is
 * payable only if it is exactly the deal the catalog advertises for this
 * resource: exact scheme, Base mainnet, USDC, Blockchain IQ's payTo, and
 * an amount at or below the catalog price. Anything else is refused, so a
 * compromised or misconfigured endpoint cannot drain the wallet.
 */
export function validateRequirement(resource: BiqResource, req: PaymentRequirementLike): void {
  const fail = (why: string) => {
    throw new Error(`Refusing x402 payment for ${resource.id}: ${why}`);
  };
  if (req.scheme !== "exact") fail(`scheme is ${req.scheme}, expected exact`);
  if (req.network !== BASE_NETWORK) fail(`network is ${req.network}, expected ${BASE_NETWORK} (Base)`);
  if (req.asset.toLowerCase() !== BASE_USDC.toLowerCase()) fail(`asset is ${req.asset}, expected Base USDC`);
  if (req.payTo.toLowerCase() !== BIQ_PAY_TO.toLowerCase()) fail(`payTo is ${req.payTo}, expected Blockchain IQ`);
  let amount: bigint;
  try { amount = BigInt(req.amount); } catch { fail(`amount ${req.amount} is not an integer`); }
  if (amount! <= 0n) fail("amount is not positive");
  if (amount! > maxAtomicAmount(resource)) {
    fail(`amount ${req.amount} exceeds catalog price $${resource.priceUsd} for ${resource.id}`);
  }
}

/** x402 PaymentPolicy: keep only requirements the guard accepts. */
export function guardPolicy(resource: BiqResource) {
  return (_version: number, reqs: PaymentRequirementLike[]) =>
    reqs.filter((req) => {
      try { validateRequirement(resource, req); return true; } catch { return false; }
    });
}
