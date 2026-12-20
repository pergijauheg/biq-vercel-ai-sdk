/** No-key demo: mock brief digest + free catalog price check.
 *  Run: npm run demo   (add BIQ_MOCK=0 to hit the free live catalog) */
import { BiqClient } from "../src/client.js";
import { createBiqTools } from "../src/tools.js";

const mock = process.env.BIQ_MOCK !== "0";
const tools = createBiqTools(new BiqClient({ mock }));
const brief = await tools.getMarketBrief.execute!({ format: "digest" }, {} as never);
console.log(brief.brief);
console.log(`\nSpent: $${brief.spentUsd} (mock=${mock})`);
