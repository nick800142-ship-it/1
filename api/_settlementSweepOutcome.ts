export type SettlementSweepOutcome = "confirmed" | "pending" | "failed";

export function classifySettlementSweepOutcome(statusCode: number, body: unknown): SettlementSweepOutcome {
  if (statusCode < 200 || statusCode >= 300) return "failed";
  if (body && typeof body === "object" && "status" in body && body.status === "confirmed") return "confirmed";
  return "pending";
}
