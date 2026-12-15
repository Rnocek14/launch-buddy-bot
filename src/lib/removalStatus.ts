export type RemovalStatus = "found" | "request_sent" | "needs_customer" | "waiting" | "removed" | "failed";
export type RemovalMethod = "email" | "form" | "auto_form";

export const REMOVAL_STATUS_LABEL: Record<RemovalStatus, string> = {
  found: "Found — awaiting action",
  request_sent: "Request submitted",
  needs_customer: "Needs your action",
  waiting: "Waiting on broker",
  removed: "Removal verified by later scan",
  failed: "Couldn't complete",
};

export function isManualAction(row: { status: RemovalStatus; method?: RemovalMethod | null }) {
  return row.status === "needs_customer" || (row.status === "found" && row.method === "form");
}

export function safeOptOutUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export function summarizeRemovals(rows: { status: RemovalStatus; method?: RemovalMethod | null }[]) {
  const s = { sent: 0, removed: 0, waiting: 0, needsYou: 0, failed: 0 };
  for (const r of rows) {
    if (r.status === "removed") s.removed++;
    else if (isManualAction(r)) s.needsYou++;
    else if (r.status === "request_sent" || r.status === "waiting") { s.sent++; s.waiting++; }
    else if (r.status === "found") s.waiting++;
    else if (r.status === "failed") s.failed++;
  }
  return s;
}
