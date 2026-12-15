import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { REMOVAL_STATUS_LABEL, summarizeRemovals, isManualAction, safeOptOutUrl, type RemovalStatus, type RemovalMethod } from "@/lib/removalStatus";

type Row = { id: string; status: RemovalStatus; method: RemovalMethod; updated_at: string; data_brokers: { name: string; opt_out_url: string | null; instructions: string | null } | null };

export function RemovalProgress() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setError(false);
    (async () => {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) throw new Error("Sign in required");
        const { data, error: queryError } = await (supabase as any).from("broker_removal_requests")
          .select("id,status,method,updated_at,data_brokers(name,opt_out_url,instructions)")
          .eq("user_id", user.id).order("updated_at", { ascending: false });
        if (queryError) throw queryError;
        if (active) setRows(data ?? []);
      } catch {
        if (active) setError(true);
      }
    })();
    return () => { active = false; };
  }, [attempt]);
  if (error) return <section className="border border-border bg-card p-5"><p className="font-medium">Removal progress unavailable</p><p className="text-sm text-muted-foreground">Your status could not be loaded. No removal outcome is implied.</p><button className="underline text-sm mt-2" onClick={() => setAttempt(n => n + 1)}>Retry</button></section>;
  if (!rows || rows.length === 0) return null;
  const s = summarizeRemovals(rows);
  return (
    <section className="border border-border bg-card p-5 sm:p-6">
      <p className="section-label mb-2">Your removal action center</p>
      <p className="text-sm text-muted-foreground mb-4">Follow each listing from discovery to submission to a later verification check. A submitted request is not proof of removal.</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5 font-mono">
        <div><p className="text-2xl text-foreground">{s.removed}</p><p className="text-xs text-muted-foreground">verified removed</p></div>
        <div><p className="text-2xl text-foreground">{s.waiting}</p><p className="text-xs text-muted-foreground">pending / waiting</p></div>
        <div><p className="text-2xl text-foreground">{s.needsYou}</p><p className="text-xs text-muted-foreground">need your action</p></div>
        <div><p className="text-2xl text-foreground">{s.failed}</p><p className="text-xs text-muted-foreground">not completed</p></div>
      </div>
      <ul className="divide-y divide-border border-t border-border">
        {rows.map((r) => {
          const manual = isManualAction(r);
          const url = safeOptOutUrl(r.data_brokers?.opt_out_url);
          return <li key={r.id} className="py-4 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-medium text-foreground">{r.data_brokers?.name ?? "Broker"}</span>
              <span className={manual ? "text-concern" : "text-muted-foreground"}>{manual ? "Your action needed" : REMOVAL_STATUS_LABEL[r.status]}</span>
            </div>
            {manual && <div className="mt-2 space-y-2">
              <p className="text-muted-foreground">{r.data_brokers?.instructions || "Open the broker's official opt-out page and follow its verification instructions."}</p>
              {url ? <a href={url} target="_blank" rel="noopener noreferrer" className="inline-block underline text-primary">Open opt-out form</a> : <Link to="/broker-scan" className="underline text-primary">View broker instructions</Link>}
              <p className="text-xs text-muted-foreground">Opening or submitting a form does not confirm removal. Only a later successful scan can verify it.</p>
            </div>}
            {r.status === "failed" && <Link to="/broker-scan" className="block underline mt-2">Review listing and opt-out options</Link>}
          </li>;
        })}
      </ul>
      <Link to="/broker-scan" className="inline-block text-sm underline mt-4">View broker scan and recheck results</Link>
    </section>
  );
}
