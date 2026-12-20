import { wrapFetchWithPayment, x402Client, decodePaymentResponseHeader } from "@x402/fetch";
import { ExactEvmScheme, toClientEvmSigner } from "@x402/evm";
import { privateKeyToAccount } from "viem/accounts";
import { BIQ_BASE_URL, RESOURCES, type BiqResource } from "./resources.js";
import { guardPolicy, validateRequirement } from "./guard.js";
import { MOCK_RESPONSES } from "./mock.js";

export interface BiqClientOptions {
  /** EVM private key (0x...) of a wallet holding USDC on Base.
   *  Omit for free resources and mock mode. Never commit this. */
  privateKey?: `0x${string}`;
  /** Return fixture data instead of calling the API. No key, no payment. */
  mock?: boolean;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

export interface BiqCallResult {
  resource: string;
  priceUsd: number;
  paid: boolean;
  /** Settlement transaction hash on Base, when the server reports one. */
  transactionHash?: string;
  data: unknown;
}

export class BiqClient {
  private readonly opts: BiqClientOptions;
  constructor(opts: BiqClientOptions = {}) { this.opts = opts; }

  async call(resourceKey: keyof typeof RESOURCES): Promise<BiqCallResult> {
    const resource = RESOURCES[resourceKey];
    if (this.opts.mock) {
      return { resource: resource.id, priceUsd: resource.priceUsd, paid: false, data: MOCK_RESPONSES[resource.id] ?? null };
    }
    const url = `${this.opts.baseUrl ?? BIQ_BASE_URL}${resource.path}`;
    const baseFetch = this.opts.fetchImpl ?? fetch;

    if (resource.priceUsd === 0) {
      const res = await baseFetch(url);
      return { resource: resource.id, priceUsd: 0, paid: false, data: await readJson(res, resource) };
    }
    if (!this.opts.privateKey) {
      throw new Error(
        `${resource.id} costs $${resource.priceUsd} USDC on Base. ` +
        `Set a funded wallet private key (env BIQ_PRIVATE_KEY) or use mock mode.`,
      );
    }
    const account = privateKeyToAccount(this.opts.privateKey);
    const client = new x402Client()
      .register("eip155:8453", new ExactEvmScheme(toClientEvmSigner(account)))
      .registerPolicy(guardPolicy(resource) as never)
      .onBeforePaymentCreation(async (ctx: { selectedRequirements?: unknown }) => {
        // Belt and braces: re-validate the exact requirement being signed.
        if (ctx?.selectedRequirements) {
          validateRequirement(resource, ctx.selectedRequirements as never);
        }
      });
    const fetchWithPay = wrapFetchWithPayment(baseFetch, client);
    const res = await fetchWithPay(url);
    const data = await readJson(res, resource);
    let transactionHash: string | undefined;
    const settleHeader = res.headers.get("PAYMENT-RESPONSE") ?? res.headers.get("X-PAYMENT-RESPONSE");
    if (settleHeader) {
      try {
        const decoded = decodePaymentResponseHeader(settleHeader) as { transaction?: string };
        transactionHash = decoded?.transaction;
      } catch { /* settlement header is informational only */ }
    }
    return { resource: resource.id, priceUsd: resource.priceUsd, paid: true, transactionHash, data };
  }
}

async function readJson(res: Response, resource: BiqResource): Promise<unknown> {
  const text = await res.text();
  let body: unknown;
  try { body = JSON.parse(text); } catch { body = text; }
  if (!res.ok) {
    throw new Error(`Blockchain IQ ${resource.id} returned HTTP ${res.status}: ${text.slice(0, 300)}`);
  }
  return body;
}

export function clientFromEnv(env: NodeJS.ProcessEnv = process.env): BiqClient {
  return new BiqClient({
    privateKey: (env.BIQ_PRIVATE_KEY as `0x${string}`) || undefined,
    mock: env.BIQ_MOCK === "1",
  });
}
