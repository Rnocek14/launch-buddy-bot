import { describe, it, expect } from "vitest";
import { summarizeRemovals, isManualAction, safeOptOutUrl } from "../src/lib/removalStatus";
describe("removal summary", () => {
  it("counts only confirmed removals as removed", () => {
    expect(summarizeRemovals([{ status: "removed" }, { status: "request_sent" }, { status: "failed" }]).removed).toBe(1);
  });
  it("counts broker confirmations as needing the customer", () => {
    expect(summarizeRemovals([{ status: "needs_customer" }]).needsYou).toBe(1);
  });
});

describe("customer removal action center", () => {
  it("puts unsent manual opt-outs in the customer's action queue, not in delivery", () => {
    const form = { status: "found", method: "form" } as const;
    expect(isManualAction(form)).toBe(true);
    expect(summarizeRemovals([form, { status: "found", method: "email" }, { status: "failed" }, { status: "request_sent" }])).toEqual({ sent: 1, removed: 0, waiting: 2, needsYou: 1, failed: 1 });
  });
  it("never treats a form submission or a failure as verified removal", () => {
    expect(summarizeRemovals([{status:"request_sent",method:"form"},{status:"waiting"},{status:"failed"}]).removed).toBe(0);
  });
  it("rejects non-HTTPS and credential-bearing opt-out links", () => {
    for (const url of ["javascript:alert(1)", "http://example.com", "https://name:pass@example.com", "not a URL", null]) expect(safeOptOutUrl(url)).toBeNull();
    expect(safeOptOutUrl("https://example.com/opt-out")).toBe("https://example.com/opt-out");
  });
});
