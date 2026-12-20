/** Turn a market-brief payload into a readable Markdown digest.
 *  Defensive: unknown shapes fall back to pretty JSON. */
export function formatBrief(payload: unknown): string {
  const root = payload as { data?: { asOf?: string; coins?: unknown[]; events?: unknown[]; flags?: unknown[] } };
  const data = root?.data;
  if (!data || !Array.isArray(data.coins)) return "```json\n" + JSON.stringify(payload, null, 2) + "\n```";
  const lines: string[] = [`## Market brief${data.asOf ? ` (${data.asOf})` : ""}`, ""];
  lines.push("| Coin | Price | 24h | 7d | 30d |", "|---|---:|---:|---:|---:|");
  for (const raw of data.coins) {
    const c = raw as Record<string, unknown>;
    const pct = (v: unknown) => (typeof v === "number" ? `${v >= 0 ? "+" : ""}${v.toFixed(1)}%` : "—");
    lines.push(`| ${c.symbol ?? "?"} | ${c.price ?? "—"} | ${pct(c.change24h)} | ${pct(c.change7d)} | ${pct(c.change30d)} |`);
  }
  if (Array.isArray(data.events) && data.events.length) {
    lines.push("", "### Next 48h events");
    for (const raw of data.events) {
      const e = raw as Record<string, unknown>;
      lines.push(`- ${e.date ?? ""} ${e.time ?? ""} ${e.title ?? JSON.stringify(e)}`.trim());
    }
  }
  if (Array.isArray(data.flags) && data.flags.length) {
    lines.push("", "### Risk flags", ...data.flags.map((f) => `- ${String(f)}`));
  }
  lines.push("", "_Source: Blockchain IQ x402 API. Market data and analysis, not investment advice._");
  return lines.join("\n");
}
