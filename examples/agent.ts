/** Research agent: Vercel AI SDK generateText + Blockchain IQ tools.
 *  Needs OPENAI_API_KEY for the model. Paid tools additionally need
 *  BIQ_PRIVATE_KEY (wallet with USDC on Base); without it, run with
 *  BIQ_MOCK=1 to see the full tool-calling loop on fixture data.
 *  Run: BIQ_MOCK=1 OPENAI_API_KEY=... npm run agent -- "your question" */
import { generateText, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";
import { createBiqTools } from "../src/tools.js";

const question = process.argv.slice(2).join(" ") ||
  "Give me a short market risk note for today. Start with the market brief, then check event risk if the brief flags anything.";
const { text, steps } = await generateText({
  model: openai(process.env.BIQ_MODEL ?? "gpt-4o-mini"),
  system:
    "You are a crypto market research agent. Buy data with the Blockchain IQ tools instead of guessing prices. " +
    "Each paid tool reports spentUsd; keep total spend under $0.10 unless the user asks for more. " +
    "Cite the data source and end with: not investment advice.",
  prompt: question,
  tools: createBiqTools(),
  stopWhen: stepCountIs(6),
});
console.log(text);
console.log(`\nTool steps: ${steps.length}`);
