import { describe, expect, it } from "vitest";
import { classifySettlementSweepOutcome } from "../api/_settlementSweepOutcome";

describe("settlement sweep outcomes", () => {
  it("only counts an explicitly confirmed successful response as fixed", () => {
    expect(classifySettlementSweepOutcome(200, { status: "confirmed" })).toBe("confirmed");
    expect(classifySettlementSweepOutcome(202, { status: "pending" })).toBe("pending");
    expect(classifySettlementSweepOutcome(200, { status: "pending" })).toBe("pending");
    expect(classifySettlementSweepOutcome(200, {})).toBe("pending");
    expect(classifySettlementSweepOutcome(500, { status: "confirmed" })).toBe("failed");
    expect(classifySettlementSweepOutcome(409, { status: "released" })).toBe("failed");
  });
});
