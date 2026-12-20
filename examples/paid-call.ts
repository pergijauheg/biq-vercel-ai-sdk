/** One real paid call: the $0.01 market brief, USDC on Base.
 *  Prereqs: BIQ_PRIVATE_KEY set to a wallet holding at least $0.01 USDC
 *  on Base (plus a little ETH on Base for gas if your wallet needs it).
 *  Run: BIQ_PRIVATE_KEY=0x... npm run paid-call
 *  Prints the settlement transaction hash when the server reports one. */
import { clientFromEnv } from "../src/client.js";
import { formatBrief } from "../src/format.js";

if (!process.env.BIQ_PRIVATE_KEY) {
  console.error("Set BIQ_PRIVATE_KEY to a Base wallet holding USDC. Refusing to run without it.");
  process.exit(1);
}
const result = await clientFromEnv().call("brief");
console.log(formatBrief(result.data));
console.log(`\nPaid: $${result.priceUsd} USDC on Base`);
console.log(`Transaction hash: ${result.transactionHash ?? "(not reported in PAYMENT-RESPONSE header; check the wallet on BaseScan)"}`);
